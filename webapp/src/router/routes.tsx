import { lazy } from 'react';
import LockScreen from '../pages/Auth/LockScreen';
import UserPage from '../pages/Admin/UserPage';
import NewLogin from '../pages/Auth/NewLogin';
import UserRolePage from '../pages/Admin/UserRole';
import RegisterCover from '../pages/Auth/RegisterCover';
import LocationPage from '../pages/Admin/LocationPage';
import Language from '../pages/Language/Language';
import SystemSettings from '../pages/Auth/SystemSettings';

const Index = lazy(() => import('../pages/Index'));

const routes = [
    // dashboard
    // {
    //     path: '/',
    //     element: <LoginCover />,
    //     layout: 'blank',
    // },
    {
        path: '/',
        element: <NewLogin />,
        layout: 'blank',
    },
    {
        path: '/lockscreen',
        element: <LockScreen />,
        layout: 'blank',
    },
    {
        path: '/home',
        element: <Index />,
        layout: 'default',
    },
    // {
    //     path: '/RasiList',
    //     element: <Rasi />,
    //     layout: 'default',
    // },
    // {
    //     path: '/NakshatramList',
    //     element: <Nakshatram />,
    //     layout: 'default',
    // },
    {
        path: '/UserPage',
        element: <UserPage />,
        layout: 'default',
    },
     {
        path: '/UserRolePage',
        element: <UserRolePage />,
        layout: 'default',
    },
    
    {
        path: '/auth/cover-login',
        element: <NewLogin />,
        layout: 'blank',
    },
    {
        path: '/auth/cover-register',
        element: <RegisterCover />,
        layout: 'blank',
    },
    {
        path: '/language',
        element: <Language />,
        layout: 'default',
    },

    {
        path: '/SystemSettings',
        element: <SystemSettings/>,
        layout: 'default',
    },
     {
        path: '/LocationPage',
        element: <LocationPage/>,
        layout: 'default',
    },
    

];

export { routes };
