// Filter users based on search criteria
export const filterUsers = (users, filters) => {
  if (!users || users.length === 0) return [];
  
  return users.filter(user => {
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      const searchableFields = [
        user.id?.toString(),
        user.name?.split(' ')[0] || '',
        user.name?.split(' ')[1] || '',
        user.email || '',
        user.company?.name || '',
        user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN') : ''
      ];
      
      const matchesSearch = searchableFields.some(field => 
        field.toLowerCase().includes(searchTerm)
      );
      
      if (!matchesSearch) return false;
    }
    
    if (filters.firstName) {
      const firstName = user.name?.split(' ')[0] || '';
      if (!firstName.toLowerCase().includes(filters.firstName.toLowerCase())) {
        return false;
      }
    }
    
    if (filters.lastName) {
      const lastName = user.name?.split(' ')[1] || '';
      if (!lastName.toLowerCase().includes(filters.lastName.toLowerCase())) {
        return false;
      }
    }
    
    if (filters.email) {
      if (!user.email?.toLowerCase().includes(filters.email.toLowerCase())) {
        return false;
      }
    }
    
    if (filters.department) {
      if (!user.company?.name?.toLowerCase().includes(filters.department.toLowerCase())) {
        return false;
      }
    }
    
    if (filters.dateFrom || filters.dateTo) {
      const userDate = user.createdAt ? new Date(user.createdAt) : new Date();
      const fromDate = filters.dateFrom ? new Date(filters.dateFrom) : null;
      const toDate = filters.dateTo ? new Date(filters.dateTo) : null;
      
      if (fromDate && userDate < fromDate) {
        return false;
      }
      
      if (toDate && userDate > toDate) {
        return false;
      }
    }
    
    return true;
  });
};

export const sortUsers = (users, sortField, sortDirection = 'asc') => {
  if (!users || users.length === 0) return [];
  
  return [...users].sort((a, b) => {
    let aValue, bValue;
    
    switch (sortField) {
      case 'id':
        aValue = a.id;
        bValue = b.id;
        break;
      case 'firstName':
        aValue = a.name?.split(' ')[0] || '';
        bValue = b.name?.split(' ')[0] || '';
        break;
      case 'lastName':
        aValue = a.name?.split(' ')[1] || '';
        bValue = b.name?.split(' ')[1] || '';
        break;
      case 'email':
        aValue = a.email || '';
        bValue = b.email || '';
        break;
      case 'department':
        aValue = a.company?.name || '';
        bValue = b.company?.name || '';
        break;
      case 'createdAt':
        aValue = a.createdAt ? new Date(a.createdAt) : new Date();
        bValue = b.createdAt ? new Date(b.createdAt) : new Date();
        break;
      default:
        return 0;
    }
    
    if (typeof aValue === 'string' && typeof bValue === 'string') {
      const comparison = aValue.toLowerCase().localeCompare(bValue.toLowerCase());
      return sortDirection === 'asc' ? comparison : -comparison;
    }
    
    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
    }
    
    return 0;
  });
};

export const paginateUsers = (users, currentPage, itemsPerPage) => {
  if (!users || users.length === 0) return { paginatedUsers: [], totalPages: 0 };
  
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedUsers = users.slice(startIndex, endIndex);
  const totalPages = Math.ceil(users.length / itemsPerPage);
  
  return {
    paginatedUsers,
    totalPages,
    totalItems: users.length,
    startIndex: startIndex + 1,
    endIndex: Math.min(endIndex, users.length)
  };
};

export const transformUserData = (user) => {
  if (!user) return null;
  
  const nameParts = user.name?.split(' ') || ['', ''];
  const transformed = {
    id: user.id,
    firstName: nameParts[0] || '',
    lastName: nameParts[1] || '',
    email: user.email || '',
    department: user.company?.name || '',
    phone: user.phone || '',
    website: user.website || '',
    address: user.address ? {
      street: user.address.street,
      city: user.address.city,
      zipcode: user.address.zipcode
    } : null
  };
  
  console.log('Transformed user data:', transformed);
  return transformed;
};

export const transformToAPIFormat = (user) => {
  if (!user) return null;
  
  const apiData = {
    id: user.id,
    name: `${user.firstName} ${user.lastName}`.trim(),
    email: user.email,
    company: {
      name: user.department
    },
    phone: user.phone || '',
    website: user.website || '',
    address: user.address || null,
    createdAt: user.createdAt || new Date().toISOString()
  };
  
  console.log('Transformed to API format:', apiData);
  return apiData;
};
