const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateEmail = (email) => {
  if (!email || email.trim() === '') {
    return 'Email is required';
  }
  if (!EMAIL_REGEX.test(email)) {
    return 'Please enter a valid email address';
  }
  return null;
};

export const validateRequired = (value, fieldName) => {
  if (!value || value.trim() === '') {
    return `${fieldName} is required`;
  }
  return null;
};

export const validateName = (name, fieldName) => {
  const requiredError = validateRequired(name, fieldName);
  if (requiredError) return requiredError;
  
  if (name.length < 2) {
    return `${fieldName} must be at least 2 characters long`;
  }
  
  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return `${fieldName} can only contain letters and spaces`;
  }
  
  return null;
};

export const validateDepartment = (department) => {
  const requiredError = validateRequired(department, 'Department');
  if (requiredError) return requiredError;
  
  if (department.length < 2) {
    return 'Department must be at least 2 characters long';
  }
  
  return null;
};

export const validateUserForm = (userData) => {
  const errors = {};
  
  const firstNameError = validateName(userData.firstName, 'First Name');
  if (firstNameError) errors.firstName = firstNameError;
  
  const lastNameError = validateName(userData.lastName, 'Last Name');
  if (lastNameError) errors.lastName = lastNameError;
  
  const emailError = validateEmail(userData.email);
  if (emailError) errors.email = emailError;
  
  const departmentError = validateDepartment(userData.department);
  if (departmentError) errors.department = departmentError;
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};
