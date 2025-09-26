import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { CREATE_ORGANIZATION } from '../graphql/mutations';
import { ORG_STORAGE_KEY } from '../constants';
import { useNavigate } from 'react-router-dom';

export const OrgSelect: React.FC = () => {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [email, setEmail] = useState('');
  const [createOrg, { loading, error }] = useMutation(CREATE_ORGANIZATION);
  const navigate = useNavigate();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createOrg({ variables: { input: { name, slug, contactEmail: email } } });
    if (res.data?.createOrganization?.success) {
      localStorage.setItem(ORG_STORAGE_KEY, slug);
      navigate(`/organizations/${slug}`);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-16 card">
      <h1 className="text-2xl font-bold mb-4">Select or Create Organization</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Slug</label>
          <input className="input-field" value={slug} onChange={(e) => setSlug(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm mb-1">Contact Email</label>
          <input className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {error && <p className="text-red-600 text-sm">{error.message}</p>}
        <div className="flex justify-end">
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Saving...' : 'Continue'}
          </button>
        </div>
      </form>
    </div>
  );
};


