import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Globe2, ArrowLeft, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.warn("404 Error - Route not found:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center container py-16">
      <div className="glass-panel max-w-lg w-full p-10 rounded-3xl border border-slate-200/80 dark:border-white/10 text-center shadow-xl shadow-unesco-blue/5">
        <div className="w-16 h-16 rounded-2xl bg-unesco-blue/10 text-unesco-blue dark:text-cyan-400 grid place-items-center mx-auto mb-6">
          <Globe2 className="h-8 w-8" />
        </div>
        <div className="text-6xl font-extrabold font-display unesco-gradient-text mb-2">404</div>
        <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white mb-2">
          Page Not In Registry
        </h1>
        <p className="text-slate-600 dark:text-slate-400 text-sm mb-8">
          The requested educational resource or pathway does not exist or has been relocated to another curriculum section.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild className="bg-unesco-blue hover:bg-unesco-blue-hover text-white shadow-md">
            <Link to="/" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Return to Homepage
            </Link>
          </Button>
          <Button asChild variant="outline" className="glass-panel border-unesco-blue/30 text-unesco-blue dark:text-cyan-400">
            <Link to="/courses" className="gap-2">
              <BookOpen className="h-4 w-4" />
              Explore Curricula
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
