import React, { useState, useEffect } from 'react';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import { usePouchDB } from "@hooks/usePouchdb";

import { useTranslation } from 'react-i18next';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Modal, Input, Button, Select } from '../../components/ui'; // Using barrel file

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const CommunicationHub = () => {
  const { t } = useTranslation();
  const db = usePouchDB('messages');
  const [conversations, setConversations] = useState({});
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterChannel, setFilterChannel] = useState('');
  const [sortBy, setSortBy] = useState('timestamp');
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [emailTemplates, setEmailTemplates] = useState([]);
  const [automationTasks, setAutomationTasks] = useState([]);
  const [importData, setImportData] = useState('');
  const [exportData, setExportData] = useState('');
  const [importError, setImportError] = useState(null);

  // Initialize mock data if database is empty
  useEffect(() => {
    const initializeMockData = async () => {
      try {
        const docCount = await db.allDocs({ limit: 1 }).then((res) => res.total_rows);
        if (docCount === 0) {
          const mockMessages = [
            {
              _id: `msg_${Date.now() - 86400000}`, // Yesterday
              customerId: 'customer1',
              channel: 'whatsapp',
              text: 'Hello Amit, following up on your order.',
              timestamp: '2025-09-10T12:00:00Z',
              status: 'sent',
            },
            {
              _id: `msg_${Date.now() - 43200000}`, // 12 hours ago
              customerId: 'customer2',
              channel: 'email',
              text: 'Hi Priya, demo scheduled for tomorrow.',
              timestamp: '2025-09-11T00:45:00Z',
              status: 'sent',
            },
            {
              _id: `msg_${Date.now()}`, // Now
              customerId: 'customer3',
              channel: 'sms',
              text: 'Quote sent to Rahul, please review.',
              timestamp: '2025-09-11T12:45:00Z',
              status: 'pending',
            },
          ];
          await db.bulkDocs(mockMessages);
        }
        fetchConversations();
        // Mock email templates and automation tasks
        setEmailTemplates([
          { id: 'tmpl1', name: 'Welcome Email', content: 'Welcome to HelloShop!' },
          { id: 'tmpl2', name: 'Follow-up Email', content: 'Please follow up on your order.' },
        ]);
        setAutomationTasks([
          { id: 'auto1', name: 'Send Welcome Email', trigger: 'new_customer', lastRun: '2025-09-11T11:00:00Z' },
          { id: 'auto2', name: 'Follow-up Reminder', trigger: 'pending_order', lastRun: '2025-09-11T11:30:00Z' },
        ]);
      } catch (err) {
        console.error('Error initializing mock data:', err);
      }
    };
    initializeMockData();
  }, [db]);

  // Fetch and update conversations based on filters
  useEffect(() => {
    fetchConversations();
  }, [db, searchTerm, filterChannel, sortBy]);

  const fetchConversations = async () => {
    try {
      const res = await db.allDocs({ include_docs: true });
      let messages = res.rows.map((row) => row.doc);
      if (searchTerm) {
        messages = messages.filter((msg) =>
          msg.customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          msg.text.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      if (filterChannel) {
        messages = messages.filter((msg) => msg.channel === filterChannel);
      }
      messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const convos = messages.reduce((acc, msg) => {
        acc[msg.customerId] = acc[msg.customerId] || [];
        acc[msg.customerId].push(msg);
        return acc;
      }, {});
      setConversations(convos);
    } catch (err) {
      console.error('Error fetching conversations:', err);
    }
  };

  const sendMessage = async (customerId, channel, text) => {
    try {
      const msg = {
        _id: `msg_${Date.now()}`,
        customerId,
        channel,
        text,
        timestamp: new Date().toISOString(),
        status: 'pending',
      };
      await db.put(msg);
      fetchConversations();
    } catch (err) {
      console.error('Error sending message:', err);
    }
  };

  const editMessage = async (updatedMsg) => {
    try {
      await db.put(updatedMsg);
      fetchConversations();
      setShowEditModal(false);
    } catch (err) {
      console.error('Error editing message:', err);
    }
  };

  const deleteMessage = async (id) => {
    try {
      const msg = await db.get(id);
      await db.remove(msg);
      fetchConversations();
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  const getMessageActivityChartData = () => {
    const channelCounts = ['whatsapp', 'email', 'sms'].reduce((acc, channel) => {
      acc[channel] = Object.values(conversations).flat().filter((msg) => msg.channel === channel).length;
      return acc;
    }, {});
    return {
      labels: ['WhatsApp', 'Email', 'SMS'],
      datasets: [
        {
          label: t('messageActivity'),
          data: ['whatsapp', 'email', 'sms'].map((channel) => channelCounts[channel]),
          backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 99, 132, 0.6)'],
          borderWidth: 1,
        },
      ],
    };
  };

  const handleImportData = () => {
    try {
      if (!importData.trim()) {
        setImportError(t('importErrorEmpty'));
        return;
      }
      const parsedData = JSON.parse(importData);
      if (!Array.isArray(parsedData)) {
        setImportError(t('importErrorInvalidFormat'));
        return;
      }
      db.bulkDocs(parsedData).then(() => {
        fetchConversations();
        setImportData('');
        setImportError(null);
      });
    } catch (err) {
      console.error('Error importing data:', err);
      setImportError(t('importErrorSyntax', { error: err.message }));
    }
  };

  const handleExportData = () => {
    const data = Object.values(conversations).flat();
    setExportData(JSON.stringify(data, null, 2));
  };

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader searchEnabled={true} />
      <div className="pt-14 pb-16 lg:pb-6 lg:pl-60">
        <div className="p-4 space-y-6">
          <NavigationBreadcrumb />
          <h1 className="text-2xl font-heading font-semibold text-foreground">
            {t('communicationHub')}
          </h1>

          {/* Communication Medium Section */}
          <section className="bg-card p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-semibold mb-2">{t('communicationMedium')}</h2>
            <p className="text-muted-foreground mb-4">{t('communicationChannelsDescription')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h3 className="font-semibold">{t('emailIntegration')}</h3>
                <p>{t('emailIntegrationDescription')}</p>
                <select
                  className="mt-2 p-2 border rounded w-full"
                  onChange={(e) => alert(`Selected template: ${e.target.value}`)}
                >
                  <option value="">{t('selectTemplate')}</option>
                  {emailTemplates.map((tmpl) => (
                    <option key={tmpl.id} value={tmpl.id}>{tmpl.name}</option>
                  ))}
                </select>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h3 className="font-semibold">{t('messaging')}</h3>
                <p>{t('chatAndMessagingDescription')}</p>
                <Button className="mt-2" onClick={() => alert(t('chatbotStarted'))}>
                  {t('startChatbot')}
                </Button>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h3 className="font-semibold">{t('phone')}</h3>
                <p>{t('phoneIntegrationDescription')}</p>
                <Button className="mt-2" onClick={() => alert(t('callLogged'))}>
                  {t('logCall')}
                </Button>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h3 className="font-semibold">{t('social')}</h3>
                <p>{t('socialMediaIntegrationDescription')}</p>
                <Button className="mt-2" onClick={() => alert(t('campaignStarted'))}>
                  {t('startCampaign')}
                </Button>
              </div>
            </div>
          </section>

          {/* Data Management and Integration Section */}
          <section className="bg-card p-4 rounded-lg shadow-md mt-6">
            <h2 className="text-xl font-semibold mb-2">{t('dataManagementAndIntegration')}</h2>
            <p className="text-muted-foreground mb-4">{t('dataManagementFocus')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3 bg-muted rounded-lg">
                <h3 className="font-semibold">{t('dataManagement')}</h3>
                <p>{t('dataManagementDescription')}</p>
                <Input
                  className="mt-2"
                  placeholder={t('importData')}
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                />
                <Button className="mt-2" onClick={handleImportData}>
                  {t('import')}
                </Button>
                {importError && <p className="text-red-500 text-sm mt-2">{importError}</p>}
                {exportData && (
                  <div className="mt-2">
                    <textarea
                      className="w-full p-2 border rounded"
                      value={exportData}
                      readOnly
                    />
                    <Button className="mt-2" onClick={() => navigator.clipboard.writeText(exportData)}>
                      {t('copyToClipboard')}
                    </Button>
                  </div>
                )}
                <Button className="mt-2" onClick={handleExportData}>
                  {t('export')}
                </Button>
              </div>
              <div className="p-3 bg-muted rounded-lg">
                <h3 className="font-semibold">{t('automationFeatures')}</h3>
                <p>{t('automationFeaturesDescription')}</p>
                <ul className="mt-2">
                  {automationTasks.map((task) => (
                    <li key={task.id} className="text-sm">
                      {task.name} ({t('lastRun')}: {new Date(task.lastRun).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })})
                    </li>
                  ))}
                </ul>
                <Button className="mt-2" onClick={() => alert(t('automationRun'))}>
                  {t('runAutomation')}
                </Button>
              </div>
            </div>
          </section>

          {/* Existing Conversation Features */}
          <div className="flex gap-4 mb-4 flex-wrap">
            <Input
              placeholder={t('searchCustomers')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={filterChannel} onChange={(e) => setFilterChannel(e.target.value)}>
              <option value="">{t('allChannels')}</option>
              {['whatsapp', 'email', 'sms'].map((channel) => (
                <option key={channel} value={channel}>
                  {t(channel)}
                </option>
              ))}
            </Select>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="timestamp">{t('sortByTime')}</option>
              <option value="status">{t('sortByStatus')}</option>
            </Select>
            <Button onClick={fetchConversations}>{t('applyFilters')}</Button>
          </div>
          <div className="flex h-[calc(100vh-550px)]">
            <div className="w-1/3 bg-muted p-4 rounded-lg shadow-md">
              <h3 className="font-semibold mb-2">{t('customers')}</h3>
              {Object.keys(conversations).map((customerId) => (
                <div
                  key={customerId}
                  className="p-2 cursor-pointer hover:bg-muted/50 rounded"
                  onClick={() => setSelectedCustomer(customerId)}
                >
                  {customerId}
                </div>
              ))}
            </div>
            <div className="w-2/3 p-4">
              {selectedCustomer && (
                <>
                  <h3 className="font-semibold mb-2">{t('chatWith')} {selectedCustomer}</h3>
                  <div className="h-3/4 bg-card p-4 rounded-lg shadow-md overflow-y-auto">
                    {conversations[selectedCustomer]?.map((msg) => (
                      <div key={msg._id} className="p-2 border-b flex justify-between items-center">
                        <div>
                          <span className="font-bold">{t(msg.channel)}: </span>{msg.text}
                          <p className="text-xs text-muted-foreground">
                            {new Date(msg.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="small"
                            onClick={() => {
                              setSelectedMessage(msg);
                              setShowEditModal(true);
                            }}
                          >
                            {t('edit')}
                          </Button>
                          <Button
                            size="small"
                            variant="destructive"
                            onClick={() => deleteMessage(msg._id)}
                          >
                            {t('delete')}
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2">
                    <Input
                      className="w-full p-2 border rounded"
                      placeholder={t('typeAMessage')}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter' && selectedCustomer) {
                          sendMessage(selectedCustomer, 'whatsapp', e.target.value);
                          e.target.value = '';
                        }
                      }}
                    />
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="mt-8">
            <div className="bg-card p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">{t('messageActivityChart')}</h2>
              <Bar
                data={getMessageActivityChartData()}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'top' }, title: { display: true, text: t('messageActivityChart') } },
                }}
              />
            </div>
          </div>

          {showEditModal && selectedMessage && (
            <Modal onClose={() => setShowEditModal(false)}>
              <h2 className="text-xl font-semibold mb-4">{t('editMessage')}</h2>
              <MessageForm initialData={selectedMessage} onSubmit={editMessage} />
            </Modal>
          )}
        </div>
      </div>
      <BottomTabNavigation />
    </div>
  );
};

// Helper Message Form Component
const MessageForm = ({ initialData = {}, onSubmit }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    _id: initialData._id || `msg_${Date.now()}`,
    customerId: initialData.customerId || '',
    channel: initialData.channel || 'whatsapp',
    text: initialData.text || '',
    timestamp: initialData.timestamp || new Date().toISOString(),
    status: initialData.status || 'pending',
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        name="text"
        value={formData.text}
        onChange={handleChange}
        placeholder={t('messageText')}
        required
      />
      <Select name="channel" value={formData.channel} onChange={handleChange}>
        {['whatsapp', 'email', 'sms'].map((channel) => (
          <option key={channel} value={channel}>
            {t(channel)}
          </option>
        ))}
      </Select>
      <Input
        name="timestamp"
        type="datetime-local"
        value={formData.timestamp.slice(0, 16)}
        onChange={handleChange}
      />
      <Select name="status" value={formData.status} onChange={handleChange}>
        {['pending', 'sent', 'delivered'].map((status) => (
          <option key={status} value={status}>
            {t(status)}
          </option>
        ))}
      </Select>
      <Button type="submit">{t('save')}</Button>
    </form>
  );
};

export default CommunicationHub;
