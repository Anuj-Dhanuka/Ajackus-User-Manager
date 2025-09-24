import { useState } from 'react';
import './SearchAndFilter.css';

const SearchAndFilter = ({ onSearch, onFilter, onClearFilters, filters }) => {
  const [showFilters, setShowFilters] = useState(false);
  const [localFilters, setLocalFilters] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    dateFrom: '',
    dateTo: ''
  });

  const handleSearchChange = (e) => {
    onSearch(e.target.value);
  };

  const handleFilterChange = (field, value) => {
    const newFilters = {
      ...localFilters,
      [field]: value
    };
    setLocalFilters(newFilters);
    onFilter(newFilters);
  };

  const handleClearFilters = () => {
    setLocalFilters({
      firstName: '',
      lastName: '',
      email: '',
      department: '',
      dateFrom: '',
      dateTo: ''
    });
    onClearFilters();
  };

  const hasActiveFilters = Object.values(localFilters).some(value => value.trim() !== '');

  return (
    <div className="search-filter-container">
      <div className="search-section">
        <div className="search-input-container">
          <input
            type="text"
            placeholder="Search users by name, email, department..."
            onChange={handleSearchChange}
            className="search-input"
          />
          <span className="search-icon">🔍</span>
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`filter-toggle-btn ${showFilters ? 'active' : ''}`}
        >
          <span>Filters</span>
          <span className={`filter-icon ${showFilters ? 'rotated' : ''}`}>
            {hasActiveFilters ? '🔽' : '▶️'}
          </span>
        </button>
      </div>

      {showFilters && (
        <div className="filters-section">
          <div className="filters-grid">
            <div className="filter-group">
              <label htmlFor="firstNameFilter">First Name</label>
              <input
                type="text"
                id="firstNameFilter"
                value={localFilters.firstName}
                onChange={(e) => handleFilterChange('firstName', e.target.value)}
                placeholder="Filter by first name"
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="lastNameFilter">Last Name</label>
              <input
                type="text"
                id="lastNameFilter"
                value={localFilters.lastName}
                onChange={(e) => handleFilterChange('lastName', e.target.value)}
                placeholder="Filter by last name"
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="emailFilter">Email</label>
              <input
                type="text"
                id="emailFilter"
                value={localFilters.email}
                onChange={(e) => handleFilterChange('email', e.target.value)}
                placeholder="Filter by email"
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="departmentFilter">Department</label>
              <input
                type="text"
                id="departmentFilter"
                value={localFilters.department}
                onChange={(e) => handleFilterChange('department', e.target.value)}
                placeholder="Filter by department"
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="dateFromFilter">Created From</label>
              <input
                type="date"
                id="dateFromFilter"
                value={localFilters.dateFrom}
                onChange={(e) => handleFilterChange('dateFrom', e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="dateToFilter">Created To</label>
              <input
                type="date"
                id="dateToFilter"
                value={localFilters.dateTo}
                onChange={(e) => handleFilterChange('dateTo', e.target.value)}
                className="filter-input"
              />
            </div>
          </div>

          {hasActiveFilters && (
            <div className="filter-actions">
              <button
                onClick={handleClearFilters}
                className="clear-filters-btn"
              >
                Clear All Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchAndFilter;
