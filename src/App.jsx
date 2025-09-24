import { useState, useEffect, useCallback } from 'react';
import { userAPI } from './services/api';
import { filterUsers, sortUsers, paginateUsers, transformUserData, transformToAPIFormat } from './utils/dataUtils';
import UserList from './components/UserList';
import UserForm from './components/UserForm';
import SearchAndFilter from './components/SearchAndFilter';
import './App.css';

function App() {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [displayedUsers, setDisplayedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [deletedUserIds, setDeletedUserIds] = useState(() => {
    const saved = localStorage.getItem('deletedUserIds');
    return saved ? JSON.parse(saved) : [];
  });
  const [newUsers, setNewUsers] = useState(() => {
    const saved = localStorage.getItem('newUsers');
    return saved ? JSON.parse(saved) : [];
  });
  const [updatedUsers, setUpdatedUsers] = useState(() => {
    const saved = localStorage.getItem('updatedUsers');
    return saved ? JSON.parse(saved) : {};
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    dateFrom: '',
    dateTo: ''
  });

  const [sortField, setSortField] = useState('id');
  const [sortDirection, setSortDirection] = useState('asc');

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  useEffect(() => {
    loadUsers();
  }, []);

  useEffect(() => {
    console.log('Users state updated:', users.length, 'users');
  }, [users]);

  useEffect(() => {
    applyFiltersAndSorting();
  }, [users, searchTerm, filters, sortField, sortDirection]);

  useEffect(() => {
    applyPagination();
  }, [filteredUsers, currentPage, itemsPerPage]);

  const loadUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await userAPI.getAllUsers();
      
      let processedUsers = data;
      
      processedUsers = processedUsers.filter(user => !deletedUserIds.includes(user.id));
      
      processedUsers = processedUsers.map(user => 
        updatedUsers[user.id] ? { ...user, ...updatedUsers[user.id] } : user
      );
      
      processedUsers = [...processedUsers, ...newUsers];
      
      setUsers(processedUsers);
      console.log('Loaded users with local state applied:', processedUsers.length);
    } catch (err) {
      setError(err.message);
      console.error('Error loading users:', err);
    } finally {
      setLoading(false);
    }
  };

  const applyFiltersAndSorting = useCallback(() => {
    let result = [...users];

    const searchAndFilterData = {
      search: searchTerm,
      ...filters
    };
    result = filterUsers(result, searchAndFilterData);

    result = sortUsers(result, sortField, sortDirection);

    setFilteredUsers(result);
    setCurrentPage(1);
  }, [users, searchTerm, filters, sortField, sortDirection]);

  const applyPagination = useCallback(() => {
    const paginationResult = paginateUsers(filteredUsers, currentPage, itemsPerPage);
    setDisplayedUsers(paginationResult.paginatedUsers);
  }, [filteredUsers, currentPage, itemsPerPage]);

  const handleSearch = (search) => {
    setSearchTerm(search);
  };

  const handleFilter = (newFilters) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      firstName: '',
      lastName: '',
      email: '',
      department: '',
      dateFrom: '',
      dateTo: ''
    });
    setSearchTerm('');
  };

  const handleSort = (field, direction) => {
    setSortField(field);
    setSortDirection(direction);
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  const handleItemsPerPageChange = (items) => {
    setItemsPerPage(items);
    setCurrentPage(1);
  };

  const handleAddUser = () => {
    setEditingUser(null);
    setIsFormOpen(true);
  };

  const handleEditUser = (user) => {
    const transformedUser = transformUserData(user);
    setEditingUser(transformedUser);
    setIsFormOpen(true);
  };

  const handleDeleteUser = async (userId) => {
    try {
      setLoading(true);
      setError(null);
      
      await userAPI.deleteUser(userId);
      
      const newDeletedIds = [...deletedUserIds, userId];
      setDeletedUserIds(newDeletedIds);
      localStorage.setItem('deletedUserIds', JSON.stringify(newDeletedIds));
      
      setUsers(prevUsers => prevUsers.filter(user => user.id !== userId));
      
      console.log(`User ${userId} deleted successfully and persisted`);
    } catch (err) {
      setError(err.message);
      console.error('Error deleting user:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData) => {
    try {
      setIsSubmitting(true);
      setError(null);

      if (editingUser) {
        const apiData = transformToAPIFormat({ ...editingUser, ...formData });
        const updatedUser = await userAPI.updateUser(editingUser.id, apiData);
        
        const newUpdatedUsers = {
          ...updatedUsers,
          [editingUser.id]: updatedUser
        };
        setUpdatedUsers(newUpdatedUsers);
        localStorage.setItem('updatedUsers', JSON.stringify(newUpdatedUsers));
        
        setUsers(prevUsers => 
          prevUsers.map(user => 
            user.id === editingUser.id ? updatedUser : user
          )
        );
        
        console.log('User updated and persisted:', updatedUser);
      } else {
        const apiData = transformToAPIFormat(formData);
        const newUser = await userAPI.createUser(apiData);
        
        const maxId = Math.max(...users.map(u => u.id), ...newUsers.map(u => u.id), 0);
        const userWithId = {
          ...newUser,
          id: newUser.id || maxId + 1,
          createdAt: new Date().toISOString()
        };
        
        const newUsersList = [...newUsers, userWithId];
        setNewUsers(newUsersList);
        localStorage.setItem('newUsers', JSON.stringify(newUsersList));
        
        setUsers(prevUsers => [...prevUsers, userWithId]);
        
        console.log('New user created and persisted:', userWithId);
      }

      setIsFormOpen(false);
      setEditingUser(null);
    } catch (err) {
      setError(err.message);
      console.error('Error saving user:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormCancel = () => {
    setIsFormOpen(false);
    setEditingUser(null);
  };

  const clearLocalData = () => {
    localStorage.removeItem('deletedUserIds');
    localStorage.removeItem('newUsers');
    localStorage.removeItem('updatedUsers');
    setDeletedUserIds([]);
    setNewUsers([]);
    setUpdatedUsers({});
    loadUsers();
    console.log('All local data cleared');
  };


  const getPaginationInfo = () => {
    const totalItems = filteredUsers.length;
    const startIndex = (currentPage - 1) * itemsPerPage + 1;
    const endIndex = Math.min(currentPage * itemsPerPage, totalItems);
    return { totalItems, startIndex, endIndex };
  };

  const paginationInfo = getPaginationInfo();

  if (loading && users.length === 0) {
    return (
      <div className="app">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="navbar">
          <div className="navbar-brand">
            <div className="logo">
              <span className="logo-text">Ajackus User Management</span>
            </div>
          </div>
          <div className="navbar-actions">
            <button
              onClick={loadUsers}
              className="btn btn-navbar refresh-btn"
              disabled={loading}
              title="Refresh data"
            >
              {loading ? '⟳' : '↻'}
            </button>
            <button
              onClick={clearLocalData}
              className="btn btn-navbar clear-data-btn"
              disabled={loading}
              title="Clear all local changes"
            >
              🗑️
            </button>
          </div>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <span>⚠️ {error}</span>
          <button onClick={() => setError(null)} className="error-close">×</button>
        </div>
      )}

      <main className="app-main">
        <div className="controls-section">
          <div className="controls-header">
            <button
              onClick={handleAddUser}
              className="btn btn-primary add-user-btn"
              disabled={loading}
            >
              + Add New User
            </button>
          </div>

          <SearchAndFilter
            onSearch={handleSearch}
            onFilter={handleFilter}
            onClearFilters={handleClearFilters}
            filters={filters}
          />
        </div>

        <UserList
          users={displayedUsers}
          onEdit={handleEditUser}
          onDelete={handleDeleteUser}
          onSort={handleSort}
          sortField={sortField}
          sortDirection={sortDirection}
          currentPage={currentPage}
          itemsPerPage={itemsPerPage}
          onPageChange={handlePageChange}
          onItemsPerPageChange={handleItemsPerPageChange}
          totalItems={paginationInfo.totalItems}
          startIndex={paginationInfo.startIndex}
          endIndex={paginationInfo.endIndex}
        />
      </main>

      {isFormOpen && (
        <UserForm
          user={editingUser}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          isLoading={isSubmitting}
        />
      )}
    </div>
  );
}

export default App;
