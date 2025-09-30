import React, { useState, useEffect } from 'react';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import { usePouchDB } from "@hooks/usePouchdb";
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { useTranslation } from 'react-i18next';
import { Bar, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Modal, Input, Button, Select } from '../../components/ui'; // Using barrel file

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const LeadManagement = () => {
  const { t } = useTranslation();
  const db = usePouchDB('leads');
  const [leads, setLeads] = useState([]);
  const [stages, setStages] = useState(['New', 'Contacted', 'Qualified', 'Converted', 'Lost']);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedLead, setSelectedLead] = useState(null);
  const [apiKey, setApiKey] = useState(localStorage.getItem('aiApiKey') || '');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('name');

  useEffect(() => {
    fetchLeads();
  }, [db, searchTerm, filterStatus, sortBy]);

  const fetchLeads = async () => {
    try {
      const res = await db.allDocs({ include_docs: true });
      let fetchedLeads = res.rows.map((row) => row.doc);
      if (searchTerm) {
        fetchedLeads = fetchedLeads.filter((lead) =>
          lead.name.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      if (filterStatus) {
        fetchedLeads = fetchedLeads.filter((lead) => lead.stage === filterStatus);
      }
      fetchedLeads.sort((a, b) => {
        if (sortBy === 'score') return calculateScore(b) - calculateScore(a);
        return a[sortBy].localeCompare(b[sortBy]);
      });
      setLeads(fetchedLeads);
    } catch (error) {
      console.error('Error fetching leads:', error);
    }
  };

  const handleDragEnd = async (result) => {
    if (!result.destination) return;
    const lead = leads.find((l) => l._id === result.draggableId);
    lead.stage = stages[result.destination.droppableId];
    await db.put(lead);
    fetchLeads();
  };

  const calculateScore = (lead) => {
    const recency = Math.max(
      0,
      100 - (new Date() - new Date(lead.lastInteraction || lead.createdAt)) / (1000 * 60 * 60 * 24)
    );
    const frequency = Math.min(100, (lead.interactions || []).length * 10);
    const monetary = Math.min(100, (lead.totalSpend || 0) / 1000);
    return Math.round((recency + frequency + monetary) / 3);
  };

  const addLead = async (newLead) => {
    const id = `lead_${Date.now()}`;
    const lead = {
      _id: id,
      ...newLead,
      createdAt: new Date().toISOString(),
      stage: 'New',
      interactions: [],
    };
    await db.put(lead);
    fetchLeads();
    setShowAddModal(false);
  };

  const editLead = async (updatedLead) => {
    await db.put(updatedLead);
    fetchLeads();
    setShowEditModal(false);
  };

  const deleteLead = async (id) => {
    const lead = await db.get(id);
    await db.remove(lead);
    fetchLeads();
  };

  const getAiSuggestion = async (lead) => {
    if (!apiKey) {
      setAiSuggestion(t('aiKeyRequired'));
      return;
    }
    try {
      const response = await fetch('https://api.openai.com/v1/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo', // Replace with actual model if using xAI API
          prompt: `Suggest next steps for this lead: Name: ${lead.name}, Score: ${calculateScore(lead)}, Stage: ${lead.stage}, Total Spend: ₹${lead.totalSpend || 0}`,
          max_tokens: 150,
        }),
      });
      const data = await response.json();
      setAiSuggestion(data.choices[0].text.trim() || t('aiNoSuggestion'));
    } catch (error) {
      console.error('AI suggestion error:', error);
      setAiSuggestion(t('aiError', { error: error.message }));
    }
  };

  const getLeadScoreChartData = () => {
    const scores = leads.map((lead) => calculateScore(lead));
    const data = [0, 0, 0, 0, 0]; // 0-20, 21-40, 41-60, 61-80, 81-100
    scores.forEach((score) => {
      const index = Math.min(Math.floor(score / 20), 4);
      data[index]++;
    });
    return {
      labels: ['0-20', '21-40', '41-60', '61-80', '81-100'],
      datasets: [
        {
          label: t('leadScoreDistribution'),
          data,
          backgroundColor: 'rgba(75, 192, 192, 0.6)',
          borderColor: 'rgba(75, 192, 192, 1)',
          borderWidth: 1,
        },
      ],
    };
  };

  const getConversionFunnelData = () => {
    const counts = stages.map((stage) => leads.filter((lead) => lead.stage === stage).length);
    return {
      labels: stages,
      datasets: [
        {
          label: t('conversionFunnel'),
          data: counts,
          backgroundColor: ['rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(255, 206, 86, 0.6)', 'rgba(75, 192, 192, 0.6)', 'rgba(153, 102, 255, 0.6)'],
          borderWidth: 1,
        },
      ],
    };
  };

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader searchEnabled={true} />
      <div className="pt-14 pb-16 lg:pb-6 lg:pl-60">
        <div className="p-4 space-y-6">
          <NavigationBreadcrumb />
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-heading font-semibold text-foreground">
              {t('leadManagement')}
            </h1>
            <Button onClick={() => setShowAddModal(true)}>{t('addLead')}</Button>
          </div>
          <div className="flex gap-4 mb-4 flex-wrap">
            <Input
              placeholder={t('searchLeads')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">{t('allStages')}</option>
              {stages.map((stage) => (
                <option key={stage} value={stage}>
                  {t(stage)}
                </option>
              ))}
            </Select>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="name">{t('sortByName')}</option>
              <option value="score">{t('sortByScore')}</option>
              <option value="totalSpend">{t('sortBySpend')}</option>
            </Select>
            <Button onClick={fetchLeads}>{t('applyFilters')}</Button>
          </div>
          <DragDropContext onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {stages.map((stage, index) => (
                <Droppable droppableId={index.toString()} key={stage}>
                  {(provided) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className="bg-muted p-4 rounded-lg shadow-md"
                    >
                      <h3 className="font-semibold mb-2 text-lg">{t(stage)}</h3>
                      <div className="space-y-2">
                        {leads
                          .filter((lead) => lead.stage === stage)
                          .map((lead, idx) => (
                            <Draggable key={lead._id} draggableId={lead._id} index={idx}>
                              {(provided) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className="bg-card p-3 rounded-lg shadow flex flex-col gap-2 hover:bg-muted/50 transition-colors"
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <p className="font-medium text-foreground">{lead.name}</p>
                                      <p className="text-sm text-muted-foreground">
                                        Score: {calculateScore(lead)}
                                      </p>
                                      <p className="text-sm text-muted-foreground">
                                        ₹{lead.totalSpend || 0}
                                      </p>
                                    </div>
                                    <div className="flex gap-2">
                                      <Button
                                        size="small"
                                        onClick={() => {
                                          setSelectedLead(lead);
                                          setShowEditModal(true);
                                        }}
                                      >
                                        {t('edit')}
                                      </Button>
                                      <Button
                                        size="small"
                                        variant="destructive"
                                        onClick={() => deleteLead(lead._id)}
                                      >
                                        {t('delete')}
                                      </Button>
                                      <Button
                                        size="small"
                                        onClick={() => getAiSuggestion(lead)}
                                      >
                                        {t('aiSuggestion')}
                                      </Button>
                                    </div>
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    Last Interaction: {new Date(lead.lastInteraction || lead.createdAt).toLocaleDateString()}
                                  </div>
                                </div>
                              )}
                            </Draggable>
                          ))}
                        {provided.placeholder}
                      </div>
                    </div>
                  )}
                </Droppable>
              ))}
            </div>
          </DragDropContext>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <div className="bg-card p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">{t('leadScoreDistribution')}</h2>
              <Bar
                data={getLeadScoreChartData()}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'top' }, title: { display: true, text: t('leadScoreDistribution') } },
                }}
              />
            </div>
            <div className="bg-card p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">{t('conversionFunnel')}</h2>
              <Pie
                data={getConversionFunnelData()}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'right' }, title: { display: true, text: t('conversionFunnel') } },
                }}
              />
            </div>
          </div>
          {aiSuggestion && (
            <div className="bg-info p-4 rounded-lg shadow-md mt-4">
              <h3 className="font-semibold text-lg">{t('aiSuggestion')}</h3>
              <p className="text-muted-foreground">{aiSuggestion}</p>
            </div>
          )}
        </div>
      </div>
      <BottomTabNavigation />
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <h2 className="text-xl font-semibold mb-4">{t('addLead')}</h2>
          <LeadForm onSubmit={addLead} />
        </Modal>
      )}
      {showEditModal && selectedLead && (
        <Modal onClose={() => setShowEditModal(false)}>
          <h2 className="text-xl font-semibold mb-4">{t('editLead')}</h2>
          <LeadForm initialData={selectedLead} onSubmit={editLead} />
        </Modal>
      )}
    </div>
  );
};

// Helper Lead Form Component
const LeadForm = ({ initialData = {}, onSubmit }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    totalSpend: 0,
    purchaseCount: 0,
    lastInteraction: new Date().toISOString(),
    ...initialData,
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
        name="name"
        value={formData.name}
        onChange={handleChange}
        placeholder={t('name')}
        required
      />
      <Input
        name="email"
        type="email"
        value={formData.email}
        onChange={handleChange}
        placeholder={t('email')}
      />
      <Input
        name="phone"
        value={formData.phone}
        onChange={handleChange}
        placeholder={t('phone')}
      />
      <Input
        name="totalSpend"
        type="number"
        value={formData.totalSpend}
        onChange={handleChange}
        placeholder={t('totalSpend')}
      />
      <Input
        name="purchaseCount"
        type="number"
        value={formData.purchaseCount}
        onChange={handleChange}
        placeholder={t('purchaseCount')}
      />
      <Input
        name="lastInteraction"
        type="date"
        value={formData.lastInteraction.split('T')[0]}
        onChange={handleChange}
        placeholder={t('lastInteraction')}
      />
      <Button type="submit">{t('save')}</Button>
    </form>
  );
};

export default LeadManagement;
