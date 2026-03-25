import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import PaymentModal from "../components/PaymentModal";
import { toast } from "react-hot-toast";
import {
  Heart,
  Trophy,
  Target,
  Calendar,
  Award,
  Plus,
  Edit2,
  Trash2,
  UserPlus,
} from "lucide-react";

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [scores, setScores] = useState([]);
  const [registeredDraws, setRegisteredDraws] = useState([]);
  const [newScore, setNewScore] = useState("");
  const [newScoreDate, setNewScoreDate] = useState("");
  const [charities, setCharities] = useState([]);
  const [selectedCharity, setSelectedCharity] = useState(null);
  const [charityPercentage, setCharityPercentage] = useState(10);
  const [showScoreModal, setShowScoreModal] = useState(false);
  const [editingScoreIndex, setEditingScoreIndex] = useState(null);
  const [showCharityModal, setShowCharityModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard data
      let dashboardRes = { data: null };
      try {
        dashboardRes = await API.get("/users/dashboard");
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
      
      // Fetch scores
      let scoresRes = { data: [] };
      try {
        scoresRes = await API.get("/scores");
      } catch (err) {
        console.error("Scores fetch error:", err);
      }
      
      // Fetch charities
      let charitiesRes = { data: [] };
      try {
        charitiesRes = await API.get("/charity");
      } catch (err) {
        console.error("Charities fetch error:", err);
      }
      
      // Fetch registered draws
      let registeredDrawsRes = { data: [] };
      try {
        registeredDrawsRes = await API.get("/draw/user/registered");
        console.log("Registered draws loaded:", registeredDrawsRes.data.length);
      } catch (err) {
        console.error("Registered draws fetch error:", err);
        // Don't show toast for this error
      }

      setDashboardData(dashboardRes.data);
      setScores(scoresRes.data || []);
      setCharities(charitiesRes.data || []);
      setRegisteredDraws(registeredDrawsRes.data || []);
      
      if (dashboardRes.data?.charity) {
        setSelectedCharity(dashboardRes.data.charity);
        setCharityPercentage(dashboardRes.data.charityPercentage || 10);
      }
    } catch (err) {
      console.error("Fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const addScore = async () => {
    if (!newScore || newScore < 1 || newScore > 45) {
      toast.error("Score must be between 1 and 45");
      return;
    }

    try {
      const res = await API.post("/scores", {
        value: parseInt(newScore),
        date: newScoreDate || new Date().toISOString(),
      });
      setScores(res.data);
      setNewScore("");
      setNewScoreDate("");
      setShowScoreModal(false);
      toast.success("Score added successfully!");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to add score");
    }
  };

  const updateScore = async () => {
    if (!newScore || newScore < 1 || newScore > 45) {
      toast.error("Score must be between 1 and 45");
      return;
    }

    try {
      const res = await API.put(`/scores/${editingScoreIndex}`, {
        value: parseInt(newScore),
        date: newScoreDate,
      });
      setScores(res.data);
      setNewScore("");
      setNewScoreDate("");
      setEditingScoreIndex(null);
      setShowScoreModal(false);
      toast.success("Score updated successfully!");
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to update score");
    }
  };

  const deleteScore = async (index) => {
    if (!confirm("Are you sure you want to delete this score?")) return;

    try {
      const res = await API.delete(`/scores/${index}`);
      setScores(res.data);
      toast.success("Score deleted successfully!");
    } catch (err) {
      toast.error("Failed to delete score");
    }
  };

  const subscribe = (type) => {
    setSelectedPlan(type);
    setShowPaymentModal(true);
  };

  const handlePaymentSuccess = async () => {
    try {
      const res = await API.post("/users/create-subscription", { type: selectedPlan });
      toast.success(res.data.message || "Subscription activated successfully!");
      setShowPaymentModal(false);
      fetchAllData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Subscription failed");
      setShowPaymentModal(false);
    }
  };

  const cancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your subscription? You'll have access until the end of your billing period.")) return;
    
    try {
      await API.post("/users/cancel-subscription");
      toast.success("Subscription cancelled successfully");
      fetchAllData();
    } catch (err) {
      toast.error("Failed to cancel subscription");
    }
  };

  const updateCharity = async () => {
    try {
      await API.post("/users/select-charity", {
        charityId: selectedCharity?._id,
        percentage: charityPercentage,
      });
      toast.success("Charity updated successfully!");
      setShowCharityModal(false);
      fetchAllData();
    } catch (err) {
      toast.error("Failed to update charity");
    }
  };

  const getSubscriptionCard = () => {
    if (!dashboardData || !dashboardData.subscription) {
      return (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Subscription</h3>
            <Trophy className="w-5 h-5 text-rose-500" />
          </div>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-24 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-32"></div>
          </div>
        </div>
      );
    }
    
    const { subscription } = dashboardData;
    
    if (!subscription?.isActive) {
      return (
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 text-sm font-medium">Subscription</h3>
            <Trophy className="w-5 h-5 text-rose-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-400">Inactive</p>
            <p className="text-sm text-gray-600 mt-2">
              Subscribe to enter draws and win prizes
            </p>
            <div className="mt-4 space-y-2">
              <button
                onClick={() => subscribe("monthly")}
                className="w-full bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors"
              >
                Monthly - $20/month
              </button>
              <button
                onClick={() => subscribe("yearly")}
                className="w-full border-2 border-rose-500 text-rose-500 px-4 py-2 rounded-lg hover:bg-rose-50 transition-colors"
              >
                Yearly - $200/year (Save 17%)
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-3">
              💡 10% minimum goes to your chosen charity
            </p>
          </div>
        </div>
      );
    }
    
    const daysRemaining = subscription.daysRemaining || 0;
    const isExpiringSoon = daysRemaining <= 7;
    
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-gray-500 text-sm font-medium">Subscription</h3>
          <Trophy className="w-5 h-5 text-rose-500" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <p className="text-2xl font-bold text-green-600">Active</p>
            <span className="text-sm text-gray-500">
              ({subscription.type} plan)
            </span>
          </div>
          <p className="text-sm text-gray-600 mt-2">
            Started: {subscription.startDate ? new Date(subscription.startDate).toLocaleDateString() : "N/A"}
          </p>
          <p className={`text-sm mt-1 ${isExpiringSoon ? 'text-orange-600 font-semibold' : 'text-gray-600'}`}>
            Renews: {subscription.endDate ? new Date(subscription.endDate).toLocaleDateString() : "N/A"}
          </p>
          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span>Days remaining</span>
              <span className="font-semibold">{daysRemaining} days</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full transition-all ${
                  isExpiringSoon ? 'bg-orange-500' : 'bg-green-500'
                }`}
                style={{ 
                  width: `${Math.min(100, (daysRemaining / (subscription.type === 'monthly' ? 30 : 365)) * 100)}%` 
                }}
              />
            </div>
          </div>
          <button
            onClick={cancelSubscription}
            className="mt-4 text-sm text-red-500 hover:text-red-600"
          >
            Cancel Subscription
          </button>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading your impact journey...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-rose-500 via-orange-500 to-yellow-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Welcome back, {dashboardData?.user?.name?.split(" ")[0] || "Golfer"}!
          </h1>
          <p className="text-xl opacity-90">
            Track your impact, manage scores, and make a difference
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {getSubscriptionCard()}

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 text-sm font-medium">Total Winnings</h3>
              <Award className="w-5 h-5 text-yellow-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              ${dashboardData?.totalWinnings?.toFixed(2) || "0.00"}
            </p>
            <p className="text-sm text-gray-600 mt-1">Lifetime winnings</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 text-sm font-medium">Active Charity</h3>
              <Heart className="w-5 h-5 text-red-500" />
            </div>
            {dashboardData?.charity ? (
              <div>
                <p className="text-lg font-semibold text-gray-900">{dashboardData.charity.name}</p>
                <p className="text-sm text-gray-600 mt-1">{dashboardData.charityPercentage}% contribution</p>
                <button
                  onClick={() => setShowCharityModal(true)}
                  className="mt-3 text-xs text-rose-500 hover:text-rose-600"
                >
                  Change Charity
                </button>
              </div>
            ) : (
              <button
                onClick={() => setShowCharityModal(true)}
                className="text-sm text-rose-500 hover:text-rose-600"
              >
                Select a charity
              </button>
            )}
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-500 text-sm font-medium">Draws Entered</h3>
              <Calendar className="w-5 h-5 text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-gray-900">
              {registeredDraws?.length || 0}
            </p>
            <p className="text-sm text-gray-600 mt-1">Active registrations</p>
          </div>
        </div>

        {/* Registered Draws Section */}
        {registeredDraws && registeredDraws.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm mb-8">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Your Registered Draws</h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Draws you've signed up to participate in
                  </p>
                </div>
                <button
                  onClick={() => navigate("/draws")}
                  className="text-rose-500 hover:text-rose-600 text-sm font-medium"
                >
                  View All Draws →
                </button>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-3">
                {registeredDraws.map((draw) => (
                  <div key={draw._id} className="bg-gradient-to-r from-rose-50 to-orange-50 rounded-lg p-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-semibold text-gray-900">{draw.name}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Draw Date: {draw.drawDate ? new Date(draw.drawDate).toLocaleDateString() : "TBD"}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <UserPlus className="w-3 h-3 mr-1" />
                          Registered
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Scores Section */}
        <div className="bg-white rounded-xl shadow-sm mb-8">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Golf Scores</h2>
                <p className="text-sm text-gray-600 mt-1">
                  Your last 5 scores - Newest to oldest
                </p>
                <p className="text-xs text-rose-600 mt-1">
                  {scores.length}/5 scores needed for draw registration
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingScoreIndex(null);
                  setNewScore("");
                  setNewScoreDate("");
                  setShowScoreModal(true);
                }}
                className="bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Score</span>
              </button>
            </div>
          </div>

          <div className="p-6">
            {!scores || scores.length === 0 ? (
              <div className="text-center py-12">
                <Target className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No scores added yet</p>
                <p className="text-sm text-gray-400 mt-1">Add 5 scores to participate in draws</p>
                <button
                  onClick={() => setShowScoreModal(true)}
                  className="mt-3 text-rose-500 hover:text-rose-600"
                >
                  Add your first score
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {scores.map((score, index) => (
                  <div
                    key={index}
                    className="bg-gray-50 rounded-lg p-4 flex justify-between items-center hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-rose-500 to-orange-500 rounded-lg flex items-center justify-center">
                        <span className="text-white font-bold text-xl">{score.value}</span>
                      </div>
                      <div>
                        <p className="text-gray-900 font-medium">
                          Score {scores.length - index}
                        </p>
                        <p className="text-sm text-gray-500">
                          {score.date ? new Date(score.date).toLocaleDateString() : "Date not set"}
                        </p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => {
                          setEditingScoreIndex(index);
                          setNewScore(score.value);
                          setNewScoreDate(score.date ? score.date.split("T")[0] : "");
                          setShowScoreModal(true);
                        }}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteScore(index)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
                {scores.length < 5 && (
                  <div className="mt-3 p-3 bg-yellow-50 rounded-lg">
                    <p className="text-xs text-yellow-700 text-center">
                      ⚠️ You need {5 - scores.length} more score{scores.length === 4 ? '' : 's'} to participate in draws
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Active Draws Preview */}
        <div className="bg-white rounded-xl shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Upcoming Draw</h2>
              <button
                onClick={() => navigate("/draws")}
                className="text-rose-500 hover:text-rose-600 text-sm"
              >
                View All →
              </button>
            </div>
          </div>
          <div className="p-6">
            <div className="bg-gradient-to-r from-rose-500 to-orange-500 rounded-xl p-6 text-white">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-sm opacity-90">Next Draw</p>
                  <p className="text-3xl font-bold">Monthly Jackpot</p>
                </div>
                <Trophy className="w-8 h-8 opacity-75" />
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-sm opacity-75">Prize Pool</p>
                  <p className="text-xl font-bold">Est. $10,000+</p>
                </div>
                <div>
                  <p className="text-sm opacity-75">Entries</p>
                  <p className="text-xl font-bold">Active Subscribers</p>
                </div>
              </div>
              {!dashboardData?.subscription?.isActive && (
                <button
                  onClick={() => subscribe("monthly")}
                  className="w-full bg-white text-rose-500 px-4 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
                >
                  Subscribe to Enter
                </button>
              )}
              {dashboardData?.subscription?.isActive && scores && scores.length < 5 && (
                <div className="mt-3 p-2 bg-white bg-opacity-20 rounded-lg">
                  <p className="text-xs text-center">Add {5 - scores.length} more score{scores.length === 4 ? '' : 's'} to participate</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Score Modal */}
      {showScoreModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingScoreIndex !== null ? "Edit Score" : "Add New Score"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Score Value (1-45)
                </label>
                <input
                  type="number"
                  min="1"
                  max="45"
                  value={newScore}
                  onChange={(e) => setNewScore(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date
                </label>
                <input
                  type="date"
                  value={newScoreDate}
                  onChange={(e) => setNewScoreDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={editingScoreIndex !== null ? updateScore : addScore}
                className="flex-1 bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors"
              >
                {editingScoreIndex !== null ? "Update" : "Add"}
              </button>
              <button
                onClick={() => {
                  setShowScoreModal(false);
                  setEditingScoreIndex(null);
                }}
                className="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Charity Modal */}
      {showCharityModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Select a Charity</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Choose Charity
                </label>
                <select
                  value={selectedCharity?._id || ""}
                  onChange={(e) => {
                    const charity = charities.find(c => c._id === e.target.value);
                    setSelectedCharity(charity);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="">Select a charity</option>
                  {charities.map((charity) => (
                    <option key={charity._id} value={charity._id}>
                      {charity.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contribution Percentage (10-100%)
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={charityPercentage}
                  onChange={(e) => setCharityPercentage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {charityPercentage}% of your subscription goes to {selectedCharity?.name || "your chosen charity"}
                </p>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={updateCharity}
                className="flex-1 bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => setShowCharityModal(false)}
                className="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        onSuccess={handlePaymentSuccess}
        planType={selectedPlan === "monthly" ? "Monthly Plan" : "Yearly Plan"}
        amount={selectedPlan === "monthly" ? 20 : 200}
      />
    </div>
  );
}