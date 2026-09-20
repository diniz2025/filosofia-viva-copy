import Home from './pages/Home';
import Timeline from './pages/Timeline';
import Debate from './pages/Debate';
import Concepts from './pages/Concepts';
import Curation from './pages/Curation';
import ResearchAssistant from './pages/ResearchAssistant';
import Privacy from './pages/Privacy';
import Profile from './pages/Profile';
import __Layout from './Layout.jsx';


export const PAGES = {
    "Home": Home,
    "Timeline": Timeline,
    "Debate": Debate,
    "Concepts": Concepts,
    "Curation": Curation,
    "ResearchAssistant": ResearchAssistant,
    "Privacy": Privacy,
    "Profile": Profile,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};