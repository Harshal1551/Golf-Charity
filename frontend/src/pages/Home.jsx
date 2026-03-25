import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Heart, Trophy, Award, Users, Calendar, DollarSign, Shield, ArrowRight, CheckCircle, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Simple auth check - no API call
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
    setLoading(false);
  }, []);

  const stats = {
    totalRaised: 1250000,
    activeUsers: 2500,
    totalDraws: 24,
    charitiesSupported: 12
  };

  const features = [
    {
      icon: Trophy,
      title: "Win Big Prizes",
      description: "Monthly draws with jackpots that roll over. Match your scores and win cash prizes.",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Heart,
      title: "Support Charities",
      description: "10% minimum of your subscription goes to charities you care about. Make a difference.",
      color: "from-rose-500 to-pink-500"
    },
    {
      icon: Users,
      title: "Join a Community",
      description: "Connect with golfers who share your passion for making a positive impact.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: Shield,
      title: "Secure & Fair",
      description: "Blockchain-verified draws with transparent prize distribution.",
      color: "from-green-500 to-emerald-500"
    }
  ];

  const howItWorks = [
    {
      step: "1",
      title: "Subscribe",
      description: "Choose monthly or yearly plan. Your subscription funds prizes and charities.",
      icon: DollarSign
    },
    {
      step: "2",
      title: "Enter Scores",
      description: "Add your last 5 golf scores (Stableford format, 1-45 points).",
      icon: Award
    },
    {
      step: "3",
      title: "Choose Charity",
      description: "Select a cause you care about and set your contribution percentage.",
      icon: Heart
    },
    {
      step: "4",
      title: "Win & Impact",
      description: "Participate in monthly draws. Win prizes while supporting great causes.",
      icon: Trophy
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "Golf Enthusiast",
      content: "I love how ImpactGolf combines my passion for golf with giving back. Won $500 last month and supported Education For All!",
      avatar: "SJ",
      color: "from-rose-500 to-orange-500"
    },
    {
      name: "Michael Chen",
      role: "Monthly Subscriber",
      content: "The platform is so easy to use. I enter my scores monthly and love seeing my contribution to Ocean Cleanup.",
      avatar: "MC",
      color: "from-blue-500 to-cyan-500"
    },
    {
      name: "Emily Rodriguez",
      role: "First Time Winner",
      content: "Never thought golf scores could make such an impact. Won $1,200 last month and supported Healthcare Heroes!",
      avatar: "ER",
      color: "from-green-500 to-emerald-500"
    }
  ];

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-rose-50 via-orange-50 to-yellow-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center px-3 py-1 rounded-full bg-rose-100 text-rose-600 text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4 mr-1" />
                Turn Your Scores Into Impact
              </div>
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                Play Golf.
                <span className="bg-gradient-to-r from-rose-500 to-orange-500 bg-clip-text text-transparent"> Make a Difference.</span>
              </h1>
              <p className="text-xl text-gray-600 mb-8">
                Join thousands of golfers who are turning their scores into charitable impact. Win prizes while supporting causes you care about.
              </p>
              <div className="flex flex-wrap gap-4">
                {!isAuthenticated ? (
                  <>
                    <Link
                      to="/register"
                      className="bg-gradient-to-r from-rose-500 to-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
                    >
                      <span>Start Your Journey</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                    <Link
                      to="/login"
                      className="border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:border-rose-500 hover:text-rose-500 transition-all"
                    >
                      Sign In
                    </Link>
                  </>
                ) : (
                  <button
                    onClick={() => navigate("/dashboard")}
                    className="bg-gradient-to-r from-rose-500 to-orange-500 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all flex items-center space-x-2"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                )}
                <Link
                  to="/draws"
                  className="border-2 border-gray-300 text-gray-700 px-8 py-3 rounded-lg font-semibold hover:border-rose-500 hover:text-rose-500 transition-all"
                >
                  View Draws
                </Link>
              </div>
            </div>
            <div className="relative">
              <div className="bg-gradient-to-r from-rose-500 to-orange-500 rounded-2xl p-8 shadow-2xl">
                <div className="bg-white rounded-xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <p className="text-sm text-gray-500">Current Jackpot</p>
                      <p className="text-3xl font-bold text-gray-900">${(stats.totalRaised / 10).toLocaleString()}+</p>
                    </div>
                    <Trophy className="w-12 h-12 text-yellow-500" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Next Draw</span>
                      <span className="font-semibold">In 12 days</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Participants</span>
                      <span className="font-semibold">{stats.activeUsers.toLocaleString()}+</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Raised</span>
                      <span className="font-semibold">${stats.totalRaised.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="mt-6 pt-6 border-t border-gray-200">
                    <div className="flex items-center space-x-2 text-sm text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span>10% goes to charity of your choice</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-rose-500 mb-2">${stats.totalRaised.toLocaleString()}+</div>
              <div className="text-gray-600">Raised for Charity</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-rose-500 mb-2">{stats.activeUsers.toLocaleString()}+</div>
              <div className="text-gray-600">Active Golfers</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-rose-500 mb-2">{stats.totalDraws}+</div>
              <div className="text-gray-600">Draws Completed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-rose-500 mb-2">{stats.charitiesSupported}+</div>
              <div className="text-gray-600">Charities Supported</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Why Join ImpactGolf?</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every score you enter creates impact. Every subscription supports a cause.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all">
                <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Get started in minutes and start making an impact
            </p>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {howItWorks.map((item, index) => (
              <div key={index} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                  {item.step}
                </div>
                <div className="flex justify-center mb-3">
                  <item.icon className="w-8 h-8 text-rose-500" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">What Golfers Say</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Join hundreds of golfers making a difference
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="bg-white rounded-xl p-6 shadow-sm hover:shadow-lg transition-all">
                <div className={`w-12 h-12 bg-gradient-to-r ${testimonial.color} rounded-full flex items-center justify-center mb-4 text-white font-bold`}>
                  {testimonial.avatar}
                </div>
                <p className="text-gray-600 mb-4">"{testimonial.content}"</p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gradient-to-r from-rose-500 to-orange-500 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Make an Impact?
          </h2>
          <p className="text-xl text-white opacity-90 mb-8 max-w-2xl mx-auto">
            Join thousands of golfers who are turning their passion into purpose
          </p>
          {!isAuthenticated ? (
            <Link
              to="/register"
              className="inline-flex items-center space-x-2 bg-white text-rose-500 px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              <span>Get Started Today</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          ) : (
            <button
              onClick={() => navigate("/dashboard")}
              className="inline-flex items-center space-x-2 bg-white text-rose-500 px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              <span>Go to Dashboard</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Heart className="w-6 h-6 text-rose-500" />
                <span className="text-xl font-bold">ImpactGolf</span>
              </div>
              <p className="text-gray-400 text-sm">
                Turn your golf scores into social impact. Win prizes while supporting causes you care about.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><Link to="/draws" className="hover:text-white transition-colors">Draws</Link></li>
                <li><Link to="/charities" className="hover:text-white transition-colors">Charities</Link></li>
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Follow Us</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.879v-6.99h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.99C18.343 21.128 22 16.991 22 12z"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.937 4.937 0 004.604 3.417 9.868 9.868 0 01-6.102 2.104c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 0021.518-12.09c0-.213-.005-.426-.014-.637a9.935 9.935 0 002.46-2.548z"/></svg>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2026 ImpactGolf. All rights reserved. Making golf matter.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}