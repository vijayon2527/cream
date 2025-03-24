import React from 'react';
import { Route } from 'react-router-dom';

const Page404 = React.lazy(() => import('../components/pages/page404/Page404'));
const Page500 = React.lazy(() => import('../components/pages/page500/Page500'));

const UserRoutes = [
  <Route key="404" path="/404" element={<Page404 />} />,
  <Route key="500" path="/500" element={<Page500 />} />,
];

export default UserRoutes;
