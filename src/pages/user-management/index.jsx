import React, { useState, useEffect } from 'react';
import GlobalHeader from '../../components/ui/GlobalHeader';
import BottomTabNavigation from '../../components/ui/BottomTabNavigation';
import NavigationBreadcrumb from '../../components/ui/NavigationBreadcrumb';
import { usePouchDB } from "@hooks/usePouchdb";
import { useTranslation } from 'react-i18next';

const UserManagement = () => {
  const { t } = useTranslation();
  const db = usePouchDB('auth');
  const [users, setUsers] = useState([]);

  useEffect(() => {
    db.allDocs({ include_docs: true }).then(res => {
      setUsers(res.rows.map(row => row.doc));
    });
  }, [db]);

  const addUser = async (name, role) => {
    const user = {
      _id: new Date().toISOString(),
      name,
      role,
      permissions: role === 'owner' ? ['all'] : ['billing'],
    };
    await db.put(user);
    setUsers([...users, user]);
    fetch('/users/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <GlobalHeader searchEnabled={true} />
      <div className="pt-14 pb-16 lg:pb-6 lg:pl-60">
        <div className="p-4 space-y-6">
          <NavigationBreadcrumb />
          <h1 className="text-2xl font-heading font-semibold text-foreground">
            {t('User Management')}
          </h1>
          <div className="mb-4">
            <input
              type="text"
              className="p-2 border rounded mr-2"
              placeholder={t('User name')}
              id="userName"
            />
            <select className="p-2 border rounded mr-2" id="userRole">
              <option value="owner">{t('Owner')}</option>
              <option value="cashier">{t('Cashier')}</option>
            </select>
            <button
              className="bg-blue-500 text-white p-2 rounded"
              onClick={() => {
                const name = document.getElementById('userName').value;
                const role = document.getElementById('userRole').value;
                addUser(name, role);
              }}
            >
              {t('Add User')}
            </button>
          </div>
          <ul>
            {users.map(user => (
              <li key={user._id} className="p-2 border-b">
                {user.name} ({t(user.role)})
              </li>
            ))}
          </ul>
        </div>
      </div>
      <BottomTabNavigation />
    </div>
  );
};

export default UserManagement;
