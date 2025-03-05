import React from 'react';
import { Route } from 'react-router-dom';
import PrivateRoute from '../components/common/PrivateRoute';
import DefaultLayout from '../components/dashboard/layout/DefaultLayout';

const DashboardRoutes = [
  <Route 
    path="*" 
    element={
      <PrivateRoute>
        <DefaultLayout />
      </PrivateRoute>
    }
    key="dashboard"
  >
  </Route>
];

export default DashboardRoutes;