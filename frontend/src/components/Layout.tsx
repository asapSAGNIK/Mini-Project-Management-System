import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useOrg } from '../hooks/useOrg';
import { useQuery } from '@apollo/client';
import { GET_ORGANIZATIONS } from '../graphql/queries';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { orgSlug, setOrgSlug } = useOrg();
  const navigate = useNavigate();
  const [showOrgSelector, setShowOrgSelector] = useState(false);
  const orgSelectorRef = useRef<HTMLDivElement>(null);

  const { data: orgsData } = useQuery(GET_ORGANIZATIONS);
  const organizations = orgsData?.organizations || [];

  // Close org selector when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (orgSelectorRef.current && !orgSelectorRef.current.contains(event.target as Node)) {
        setShowOrgSelector(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOrgChange = (newOrgSlug: string) => {
    setOrgSlug(newOrgSlug);
    navigate(`/organizations/${newOrgSlug}`);
    setShowOrgSelector(false);
  };

  const handleDashboardClick = () => {
    if (orgSlug) {
      navigate(`/organizations/${orgSlug}`);
    } else {
      navigate('/organizations');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <span className="text-xl font-bold text-primary-600">
                Project Management
              </span>
            </div>
            <nav className="flex items-center space-x-4">
              {/* Organization Selector */}
              {orgSlug && (
                <div className="relative" ref={orgSelectorRef}>
                  <button
                    onClick={() => setShowOrgSelector(!showOrgSelector)}
                    className="flex items-center space-x-2 text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    <span>Organization: {orgSlug}</span>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  
                  {showOrgSelector && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50">
                      <div className="py-1">
                        {organizations.map((org: any) => (
                          <button
                            key={org.id}
                            onClick={() => handleOrgChange(org.slug)}
                            className={`block w-full text-left px-4 py-2 text-sm ${
                              org.slug === orgSlug 
                                ? 'bg-primary-100 text-primary-700' 
                                : 'text-gray-700 hover:bg-gray-100'
                            }`}
                          >
                            {org.name} ({org.slug})
                          </button>
                        ))}
                        <div className="border-t border-gray-100">
                          <button
                            onClick={() => navigate('/organizations')}
                            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            + Create New Organization
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              <button
                onClick={handleDashboardClick}
                className="text-gray-700 hover:text-primary-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Dashboard
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};
