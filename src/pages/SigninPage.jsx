// src/components/SignInForm/SignInForm.jsx

import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import { signIn } from '../services/authService';
import { getPublicCompanies } from '../services/companyService';


const SignInForm = ({ setUser }) => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
    const [formData, setFormData] = useState({
    company_id: '',
    username: '',
    password: '',
  });
  const [companies, setCompanies] = useState([]);

  useEffect(() => {
    getPublicCompanies()
      .then((data) => {
        if (!Array.isArray(data)) {
          setError('Unexpected response from the company API. Check the API address.');
          return;
        }
        setCompanies(data);
      })
      .catch(() => setError('Unable to load companies.'));
  }, []);
  function handleChange(event){
    setFormData({ ...formData, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event){
    event.preventDefault();
    try {
      const signedInUser = await signIn(formData);

      setUser(signedInUser);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to sign in. Please try again.');
    }
  };

  return (
    <main>
      <h1>Sign In</h1>
      <p className='error'>{error}</p>
      <form autoComplete='off' onSubmit={handleSubmit}>
                <div>
          <label htmlFor='company_id'>Company:</label>
          <select
            id='company_id'
            name='company_id'
            value={formData.company_id}
            onChange={handleChange}
          >
            <option value="">Platform Admin</option>
            {companies.map((company) => (
              <option key={company._id} value={company._id}>{company.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor='username'>Username:</label>
          <input
            type='text'
            autoComplete='off'
            id='username'
            value={formData.username}
            name='username'
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <label htmlFor='password'>Password:</label>
          <input
            type='password'
            autoComplete='off'
            id='password'
            value={formData.password}
            name='password'
            onChange={handleChange}
            required
          />
        </div>
        <div>
          <button>Sign In</button>
          <button type='button' onClick={() => navigate('/')}>Cancel</button>
        </div>
      </form>
    </main>
  );
};

export default SignInForm;
