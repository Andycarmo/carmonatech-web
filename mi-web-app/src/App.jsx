import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home";
import Resources from "./pages/Resources";
import Services from "./sections/Services";
import WorkingWithMe from "./sections/WorkingWithMe";
import Technologies from "./sections/Technologies";
import Experience from "./sections/Experience";
import Portfolio from "./sections/Portfolio/Portfolio";
import Footer from "./sections/Footer/Footer";

function HomePage() {
  return (
    <>
       <Home />
       <Services />
       {/* <WorkingWithMe /> */}
       <Technologies />
       <Experience />
       <Portfolio />
       <Footer />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/resources" element={<Resources />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;