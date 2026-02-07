/**
 * pages.config.js - Page routing configuration
 * 
 * This file is AUTO-GENERATED. Do not add imports or modify PAGES manually.
 * Pages are auto-registered when you create files in the ./pages/ folder.
 * 
 * THE ONLY EDITABLE VALUE: mainPage
 * This controls which page is the landing page (shown when users visit the app).
 * 
 * Example file structure:
 * 
 *   import HomePage from './pages/HomePage';
 *   import Dashboard from './pages/Dashboard';
 *   import Settings from './pages/Settings';
 *   
 *   export const PAGES = {
 *       "HomePage": HomePage,
 *       "Dashboard": Dashboard,
 *       "Settings": Settings,
 *   }
 *   
 *   export const pagesConfig = {
 *       mainPage: "HomePage",
 *       Pages: PAGES,
 *   };
 * 
 * Example with Layout (wraps all pages):
 *
 *   import Home from './pages/Home';
 *   import Settings from './pages/Settings';
 *   import __Layout from './Layout.jsx';
 *
 *   export const PAGES = {
 *       "Home": Home,
 *       "Settings": Settings,
 *   }
 *
 *   export const pagesConfig = {
 *       mainPage: "Home",
 *       Pages: PAGES,
 *       Layout: __Layout,
 *   };
 *
 * To change the main page from HomePage to Dashboard, use find_replace:
 *   Old: mainPage: "HomePage",
 *   New: mainPage: "Dashboard",
 *
 * The mainPage value must match a key in the PAGES object exactly.
 */
import Home from './pages/Home';
import Browse from './pages/Browse';
import BookDetail from './pages/BookDetail';
import ChapterReader from './pages/ChapterReader';
import Library from './pages/Library';
import Wallet from './pages/Wallet';
import UnlockChapter from './pages/UnlockChapter';
import AuthorDashboard from './pages/AuthorDashboard';
import AuthorBooks from './pages/AuthorBooks';
import AuthorBookNew from './pages/AuthorBookNew';
import AuthorBookEdit from './pages/AuthorBookEdit';
import AuthorChapterEdit from './pages/AuthorChapterEdit';
import AuthorVerification from './pages/AuthorVerification';
import BecomeAuthor from './pages/BecomeAuthor';
import AdminDashboard from './pages/AdminDashboard';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';
import Copyright from './pages/Copyright';
import AuthorGuidelines from './pages/AuthorGuidelines';
import Help from './pages/Help';
import Contact from './pages/Contact';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Browse": Browse,
    "BookDetail": BookDetail,
    "ChapterReader": ChapterReader,
    "Library": Library,
    "Wallet": Wallet,
    "UnlockChapter": UnlockChapter,
    "AuthorDashboard": AuthorDashboard,
    "AuthorBooks": AuthorBooks,
    "AuthorBookNew": AuthorBookNew,
    "AuthorBookEdit": AuthorBookEdit,
    "AuthorChapterEdit": AuthorChapterEdit,
    "AuthorVerification": AuthorVerification,
    "BecomeAuthor": BecomeAuthor,
    "AdminDashboard": AdminDashboard,
    "Terms": Terms,
    "Privacy": Privacy,
    "Copyright": Copyright,
    "AuthorGuidelines": AuthorGuidelines,
    "Help": Help,
    "Contact": Contact,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};