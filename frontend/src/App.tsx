import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ApolloProvider } from '@apollo/client'
import { client } from './graphql/client'
import { Dashboard } from './pages/Dashboard'
import { ProjectDetail } from './pages/ProjectDetail'
import { TaskDetail } from './pages/TaskDetail'
import { Layout } from './components/Layout'
import { ErrorBoundary } from './components/ErrorBoundary'
import { OrgProvider } from './hooks/useOrg'
import { OrgSelect } from './pages/OrgSelect'

function App() {
  return (
    <ErrorBoundary>
      <ApolloProvider client={client}>
        <Router>
          <OrgProvider>
            <Layout>
              <Routes>
                {/* New org-aware routes */}
                <Route path="/organizations" element={<OrgSelect />} />
                <Route path="/organizations/:slug" element={<Dashboard />} />
                <Route path="/organizations/:slug/projects/:id" element={<ProjectDetail />} />
                <Route path="/organizations/:slug/projects/:id/tasks/:taskId" element={<TaskDetail />} />

                {/* Legacy routes preserved for backward compatibility */}
                <Route path="/projects/:id" element={<ProjectDetail />} />
                <Route path="/" element={<OrgSelect />} />

                {/* Redirect unknown to root */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Layout>
          </OrgProvider>
        </Router>
      </ApolloProvider>
    </ErrorBoundary>
  )
}

export default App
