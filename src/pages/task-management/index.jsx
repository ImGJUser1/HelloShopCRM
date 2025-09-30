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

const TaskManagement = () => {
  const { t } = useTranslation();
  const db = usePouchDB('tasks');
  const [tasks, setTasks] = useState([]);
  const [statuses] = useState(['pending', 'in-progress', 'completed', 'overdue']);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [sortBy, setSortBy] = useState('dueDate');

  // Initialize mock data if database is empty
  useEffect(() => {
    const initializeMockData = async () => {
      const docCount = await db.allDocs({ limit: 1 }).then((res) => res.total_rows);
      if (docCount === 0) {
        const mockTasks = [
          {
            _id: `task_${Date.now() - 86400000}`, // Yesterday
            description: 'Follow up with Amit Sharma',
            dueDate: '2025-09-10T18:00:00Z',
            customerId: 'customer1',
            status: 'pending',
            createdAt: '2025-09-09T19:00:00Z',
          },
          {
            _id: `task_${Date.now() - 43200000}`, // 12 hours ago
            description: 'Call Priya Patel for demo',
            dueDate: '2025-09-11T09:00:00Z',
            customerId: 'customer2',
            status: 'in-progress',
            createdAt: '2025-09-10T07:00:00Z',
          },
          {
            _id: `task_${Date.now() - 21600000}`, // 6 hours ago
            description: 'Send quote to Rahul Verma',
            dueDate: '2025-09-10T14:00:00Z',
            customerId: 'customer3',
            status: 'completed',
            createdAt: '2025-09-10T13:00:00Z',
          },
          {
            _id: `task_${Date.now() - 10800000}`, // 3 hours ago
            description: 'Follow up with Sneha Gupta',
            dueDate: '2025-09-09T17:00:00Z',
            customerId: 'customer4',
            status: 'overdue',
            createdAt: '2025-09-10T16:00:00Z',
          },
          {
            _id: `task_${Date.now()}`, // Now
            description: 'Check in with Kunal Desai',
            dueDate: '2025-09-11T08:00:00Z',
            customerId: 'customer5',
            status: 'pending',
            createdAt: '2025-09-10T19:22:00Z',
          },
        ];
        await db.bulkDocs(mockTasks);
      }
      fetchTasks();
    };
    initializeMockData();
  }, [db]);

  // Fetch and update tasks based on filters
  useEffect(() => {
    fetchTasks();
  }, [db, searchTerm, filterStatus, sortBy]);

  const fetchTasks = async () => {
    try {
      const res = await db.allDocs({ include_docs: true });
      let fetchedTasks = res.rows.map((row) => row.doc);
      if (searchTerm) {
        fetchedTasks = fetchedTasks.filter((task) =>
          task.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      if (filterStatus) {
        fetchedTasks = fetchedTasks.filter((task) => task.status === filterStatus);
      }
      fetchedTasks.sort((a, b) => {
        if (sortBy === 'dueDate') {
          return new Date(a.dueDate) - new Date(b.dueDate);
        }
        return a[sortBy].localeCompare(b[sortBy]);
      });
      setTasks(fetchedTasks);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const addTask = async (description, dueDate, customerId, status = 'pending') => {
    const task = {
      _id: `task_${Date.now()}`,
      description,
      dueDate,
      customerId,
      status,
      createdAt: new Date().toISOString(),
    };
    await db.put(task);
    fetchTasks();
    setShowAddModal(false);
    // Optional: Notify backend (commented out for now)
    // fetch('/tasks/create', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(task),
    // });
  };

  const editTask = async (updatedTask) => {
    await db.put(updatedTask);
    fetchTasks();
    setShowEditModal(false);
  };

  const deleteTask = async (id) => {
    const task = await db.get(id);
    await db.remove(task);
    fetchTasks();
  };

  const getTaskCompletionChartData = () => {
    const statusCounts = statuses.reduce((acc, status) => {
      acc[status] = tasks.filter((task) => task.status === status).length;
      return acc;
    }, {});
    return {
      labels: statuses,
      datasets: [
        {
          label: t('taskCompletion'),
          data: statuses.map((status) => statusCounts[status]),
          backgroundColor: ['rgba(255, 99, 132, 0.6)', 'rgba(54, 162, 235, 0.6)', 'rgba(75, 192, 192, 0.6)', 'rgba(153, 102, 255, 0.6)'],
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
              {t('taskManagement')}
            </h1>
            <Button onClick={() => setShowAddModal(true)}>{t('addTask')}</Button>
          </div>
          <div className="flex gap-4 mb-4 flex-wrap">
            <Input
              placeholder={t('searchTasks')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">{t('allStatuses')}</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {t(status)}
                </option>
              ))}
            </Select>
            <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="dueDate">{t('sortByDueDate')}</option>
              <option value="description">{t('sortByDescription')}</option>
              <option value="status">{t('sortByStatus')}</option>
            </Select>
            <Button onClick={fetchTasks}>{t('applyFilters')}</Button>
          </div>
          <ul className="space-y-2">
            {tasks.map((task) => (
              <li key={task._id} className="p-3 bg-card rounded-lg shadow flex justify-between items-center">
                <div>
                  <p className="font-medium text-foreground">{task.description}</p>
                  <p className="text-sm text-muted-foreground">
                    {t('due')}: {new Date(task.dueDate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {t('status')}: {t(task.status)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="small"
                    onClick={() => {
                      setSelectedTask(task);
                      setShowEditModal(true);
                    }}
                  >
                    {t('edit')}
                  </Button>
                  <Button
                    size="small"
                    variant="destructive"
                    onClick={() => deleteTask(task._id)}
                  >
                    {t('delete')}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <div className="bg-card p-4 rounded-lg shadow-md">
              <h2 className="text-xl font-semibold mb-4">{t('taskCompletionChart')}</h2>
              <Bar
                data={getTaskCompletionChartData()}
                options={{
                  responsive: true,
                  plugins: { legend: { position: 'top' }, title: { display: true, text: t('taskCompletionChart') } },
                }}
              />
            </div>
          </div>
        </div>
      </div>
      <BottomTabNavigation />
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <h2 className="text-xl font-semibold mb-4">{t('addTask')}</h2>
          <TaskForm onSubmit={addTask} />
        </Modal>
      )}
      {showEditModal && selectedTask && (
        <Modal onClose={() => setShowEditModal(false)}>
          <h2 className="text-xl font-semibold mb-4">{t('editTask')}</h2>
          <TaskForm initialData={selectedTask} onSubmit={editTask} />
        </Modal>
      )}
    </div>
  );
};

// Helper Task Form Component
const TaskForm = ({ initialData = {}, onSubmit }) => {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    description: '',
    dueDate: new Date().toISOString().split('T')[0],
    customerId: 'customer1',
    status: 'pending',
    ...initialData,
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData.description, formData.dueDate, formData.customerId, formData.status);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder={t('taskDescription')}
        required
      />
      <Input
        name="dueDate"
        type="date"
        value={formData.dueDate}
        onChange={handleChange}
        placeholder={t('dueDate')}
      />
      <Input
        name="customerId"
        value={formData.customerId}
        onChange={handleChange}
        placeholder={t('customerId')}
      />
      <Select name="status" value={formData.status} onChange={handleChange}>
        {['pending', 'in-progress', 'completed', 'overdue'].map((status) => (
          <option key={status} value={status}>
            {t(status)}
          </option>
        ))}
      </Select>
      <Button type="submit">{t('save')}</Button>
    </form>
  );
};

export default TaskManagement;
