import { useState } from 'react';
import './UserList.css';

const UserList = ({ 
  users, 
  onEdit, 
  onDelete, 
  onSort, 
  sortField, 
  sortDirection,
  currentPage,
  itemsPerPage,
  onPageChange,
  onItemsPerPageChange,
  totalItems,
  startIndex,
  endIndex
}) => {
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const handleSort = (field) => {
    const newDirection = sortField === field && sortDirection === 'asc' ? 'desc' : 'asc';
    onSort(field, newDirection);
  };

  const handleDeleteClick = (user) => {
    setDeleteConfirm(user);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirm) {
      onDelete(deleteConfirm.id);
      setDeleteConfirm(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirm(null);
  };

  const getSortIcon = (field) => {
    if (sortField !== field) {
      return '↕️';
    }
    return sortDirection === 'asc' ? '↑' : '↓';
  };

  const formatUserData = (user) => {
    const nameParts = user.name?.split(' ') || ['', ''];
    return {
      id: user.id,
      firstName: nameParts[0] || '',
      lastName: nameParts[1] || '',
      email: user.email || '',
      department: user.company?.name || '',
      createdAt: user.createdAt || new Date().toISOString()
    };
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!users || users.length === 0) {
    return (
      <div className="user-list-container">
        <div className="no-users">
          <p>No users found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="user-list-container">
      <div className="results-info">
        <span>
          Showing {startIndex} to {endIndex} of {totalItems} users
        </span>
        <div className="items-per-page">
          <label htmlFor="itemsPerPage">Items per page:</label>
          <select
            id="itemsPerPage"
            value={itemsPerPage}
            onChange={(e) => onItemsPerPageChange(parseInt(e.target.value))}
            className="items-select"
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
      </div>

      <div className="table-container">
        <table className="user-table">
          <thead>
            <tr>
              <th 
                className="sortable"
                onClick={() => handleSort('id')}
              >
                ID {getSortIcon('id')}
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('firstName')}
              >
                First Name {getSortIcon('firstName')}
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('lastName')}
              >
                Last Name {getSortIcon('lastName')}
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('email')}
              >
                Email {getSortIcon('email')}
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('department')}
              >
                Department {getSortIcon('department')}
              </th>
              <th 
                className="sortable"
                onClick={() => handleSort('createdAt')}
              >
                Created Date {getSortIcon('createdAt')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => {
              const userData = formatUserData(user);
              return (
                <tr key={user.id}>
                  <td>{userData.id}</td>
                  <td>{userData.firstName}</td>
                  <td>{userData.lastName}</td>
                  <td>{userData.email}</td>
                  <td>{userData.department}</td>
                  <td>{formatDate(userData.createdAt)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        onClick={() => onEdit(user)}
                        className="btn btn-edit"
                        title="Edit user"
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDeleteClick(user)}
                        className="btn btn-delete"
                        title="Delete user"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <div className="pagination-mobile">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="btn btn-pagination-mobile"
            title="Previous page"
          >
            ‹
          </button>
          
          <span className="page-info">
            Page {currentPage} of {Math.ceil(totalItems / itemsPerPage)}
          </span>
          
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= Math.ceil(totalItems / itemsPerPage)}
            className="btn btn-pagination-mobile"
            title="Next page"
          >
            ›
          </button>
        </div>
        
        <div className="pagination-desktop">
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="btn btn-pagination"
          >
            Previous
          </button>
          
          <div className="page-numbers">
            {Array.from({ length: Math.min(5, Math.ceil(totalItems / itemsPerPage)) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`btn btn-page ${currentPage === pageNum ? 'active' : ''}`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= Math.ceil(totalItems / itemsPerPage)}
            className="btn btn-pagination"
          >
            Next
          </button>
        </div>
      </div>

      {deleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Confirm Delete</h3>
            <p>
              Are you sure you want to delete user "{deleteConfirm.name}"? 
              This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button
                onClick={handleDeleteCancel}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn btn-danger"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserList;
