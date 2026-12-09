import Home from "./pages/Home";
import Services from "./sections/Services";
import WorkingWithMe from "./sections/WorkingWithMe";
import Technologies from "./sections/Technologies";
import Experience from "./sections/Experience";
import Portfolio from "./sections/Portfolio/Portfolio";
import Footer from "./sections/Footer/Footer";

function App() {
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

export default App;