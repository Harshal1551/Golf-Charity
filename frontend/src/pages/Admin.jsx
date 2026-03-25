import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import { toast } from "react-hot-toast";
import {
  Users,
  Trophy,
  Heart,
  TrendingUp,
  Award,
  Settings,
  CheckCircle,
  XCircle,
  DollarSign,
  RefreshCw,
  Send,
  Eye,
  Edit2,
  Trash2,
  Plus,
  Calendar,
  Clock,
  Play,
} from "lucide-react";

export default function Admin() {
  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState([]);
  const [draws, setDraws] = useState([]);
  const [charities, setCharities] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCharityModal, setShowCharityModal] = useState(false);
  const [showDrawModal, setShowDrawModal] = useState(false);
  const [editingCharity, setEditingCharity] = useState(null);
  const [editingDraw, setEditingDraw] = useState(null);
  const [charityForm, setCharityForm] = useState({
    name: "",
    description: "",
    shortDescription: "",
    category: "other",
    isFeatured: false,
  });
  const [drawForm, setDrawForm] = useState({
    name: "",
    drawDate: "",
    registrationEndDate: "",
    drawType: "random",
  });
  const [drawType, setDrawType] = useState("random");
  const [simulating, setSimulating] = useState(false);
  const [createDrawLoading, setCreateDrawLoading] = useState(false);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [usersRes, drawsRes, charitiesRes, statsRes] = await Promise.all([
        API.get("/users/all"),
        API.get("/draw"),
        API.get("/charity"),
        API.get("/draw/reports/stats"),
      ]);
      setUsers(usersRes.data);
      setDraws(drawsRes.data);
      setCharities(charitiesRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error("Fetch error:", err);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  // Draw Management Functions
  const createDraw = async () => {
    // Validate form data
    if (!drawForm.name.trim()) {
      toast.error("Please enter a draw name");
      return;
    }
    if (!drawForm.drawDate) {
      toast.error("Please select a draw date");
      return;
    }
    if (!drawForm.registrationEndDate) {
      toast.error("Please select a registration end date");
      return;
    }
    
    // Validate dates
    const drawDateObj = new Date(drawForm.drawDate);
    const regEndDateObj = new Date(drawForm.registrationEndDate);
    
    if (regEndDateObj >= drawDateObj) {
      toast.error("Registration end date must be before the draw date");
      return;
    }
    
    setCreateDrawLoading(true);
    try {
      const response = await API.post("/draw/create", {
        name: drawForm.name,
        drawDate: drawForm.drawDate,
        registrationEndDate: drawForm.registrationEndDate,
        drawType: drawForm.drawType,
      });
      
      if (response.data.success) {
        toast.success("Draw created successfully!");
        setShowDrawModal(false);
        fetchAllData();
        setDrawForm({ 
          name: "", 
          drawDate: "", 
          registrationEndDate: "", 
          drawType: "random" 
        });
      }
    } catch (err) {
      console.error("Create draw error:", err);
      const errorMsg = err.response?.data?.msg || err.response?.data?.error || "Failed to create draw";
      toast.error(errorMsg);
    } finally {
      setCreateDrawLoading(false);
    }
  };

  const updateDraw = async () => {
    try {
      await API.put(`/draw/${editingDraw._id}`, drawForm);
      toast.success("Draw updated successfully!");
      setShowDrawModal(false);
      setEditingDraw(null);
      fetchAllData();
    } catch (err) {
      console.error("Update draw error:", err);
      toast.error(err.response?.data?.msg || "Failed to update draw");
    }
  };

  const openDraw = async (drawId) => {
    try {
      await API.post(`/draw/${drawId}/open`);
      toast.success("Draw opened for registrations!");
      fetchAllData();
    } catch (err) {
      console.error("Open draw error:", err);
      toast.error(err.response?.data?.msg || "Failed to open draw");
    }
  };

  const simulateDraw = async (drawId) => {
    try {
      setSimulating(true);
      await API.post(`/draw/${drawId}/simulate`);
      toast.success("Draw simulated successfully!");
      fetchAllData();
    } catch (err) {
      console.error("Simulate draw error:", err);
      toast.error(err.response?.data?.msg || "Failed to simulate draw");
    } finally {
      setSimulating(false);
    }
  };

  const publishDraw = async (drawId) => {
    if (!confirm("Publishing will make this draw official and notify winners. Continue?")) return;
    try {
      await API.post(`/draw/${drawId}/publish`);
      toast.success("Draw published successfully!");
      fetchAllData();
    } catch (err) {
      console.error("Publish draw error:", err);
      toast.error("Failed to publish draw");
    }
  };

  const deleteDraw = async (drawId) => {
    if (!confirm("Are you sure you want to delete this draw?")) return;
    try {
      await API.delete(`/draw/${drawId}`);
      toast.success("Draw deleted successfully!");
      fetchAllData();
    } catch (err) {
      console.error("Delete draw error:", err);
      toast.error("Failed to delete draw");
    }
  };

  const verifyWinner = async (drawId, userId) => {
    const url = prompt("Enter verification proof URL (screenshot or document):");
    if (!url) return;
    try {
      await API.put(`/draw/verify/${drawId}/${userId}`, { proofUrl: url });
      toast.success("Winner verified!");
      fetchAllData();
    } catch (err) {
      console.error("Verify winner error:", err);
      toast.error("Failed to verify winner");
    }
  };

  const markPayout = async (drawId, userId) => {
    if (!confirm("Mark this payout as completed?")) return;
    try {
      await API.put(`/draw/payout/${drawId}/${userId}`);
      toast.success("Payout marked as completed!");
      fetchAllData();
    } catch (err) {
      console.error("Mark payout error:", err);
      toast.error("Failed to mark payout");
    }
  };

  // Charity Management Functions
  const saveCharity = async () => {
    try {
      if (editingCharity) {
        await API.put(`/charity/${editingCharity._id}`, charityForm);
        toast.success("Charity updated!");
      } else {
        await API.post("/charity", charityForm);
        toast.success("Charity added!");
      }
      fetchAllData();
      setShowCharityModal(false);
      setEditingCharity(null);
      setCharityForm({
        name: "",
        description: "",
        shortDescription: "",
        category: "other",
        isFeatured: false,
      });
    } catch (err) {
      console.error("Save charity error:", err);
      toast.error("Failed to save charity");
    }
  };

  const deleteCharity = async (id) => {
    if (!confirm("Are you sure you want to delete this charity?")) return;
    try {
      await API.delete(`/charity/${id}`);
      toast.success("Charity deleted!");
      fetchAllData();
    } catch (err) {
      console.error("Delete charity error:", err);
      toast.error("Failed to delete charity");
    }
  };

  const editCharity = (charity) => {
    setEditingCharity(charity);
    setCharityForm({
      name: charity.name,
      description: charity.description,
      shortDescription: charity.shortDescription,
      category: charity.category,
      isFeatured: charity.isFeatured,
    });
    setShowCharityModal(true);
  };

  const getStatusBadge = (status) => {
    const badges = {
      upcoming: "bg-gray-100 text-gray-800",
      open: "bg-green-100 text-green-800",
      closed: "bg-yellow-100 text-yellow-800",
      simulated: "bg-blue-100 text-blue-800",
      published: "bg-purple-100 text-purple-800",
      completed: "bg-gray-100 text-gray-800",
    };
    
    const labels = {
      upcoming: "Upcoming",
      open: "Open",
      closed: "Closed",
      simulated: "Simulated",
      published: "Published",
      completed: "Completed",
    };
    
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${badges[status] || badges.upcoming}`}>
        {labels[status] || status}
      </span>
    );
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading admin panel...</p>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: TrendingUp },
    { id: "users", label: "Users", icon: Users },
    { id: "draws", label: "Draws", icon: Trophy },
    { id: "charities", label: "Charities", icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Manage your platform and monitor performance</p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-2 mb-8 border-b border-gray-200 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 font-medium transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? "text-rose-500 border-b-2 border-rose-500"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 text-sm font-medium">Total Users</h3>
                  <Users className="w-5 h-5 text-blue-500" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{stats.totalUsers}</p>
                <p className="text-sm text-gray-600 mt-1">
                  {stats.activeSubscribers} active subscribers
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 text-sm font-medium">Total Prize Pool</h3>
                  <Trophy className="w-5 h-5 text-yellow-500" />
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  ${(stats.totalPrizePool || 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 text-sm font-medium">Charity Contributions</h3>
                  <Heart className="w-5 h-5 text-red-500" />
                </div>
                <p className="text-3xl font-bold text-gray-900">
                  ${(stats.totalCharityContributions || 0).toLocaleString()}
                </p>
              </div>

              <div className="bg-white rounded-xl shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-gray-500 text-sm font-medium">Total Draws</h3>
                  <Award className="w-5 h-5 text-purple-500" />
                </div>
                <p className="text-3xl font-bold text-gray-900">{draws.length}</p>
              </div>
            </div>

            {stats.drawStats && stats.drawStats.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h3 className="text-lg font-bold mb-4">Draw Statistics</h3>
                <div className="space-y-4">
                  {stats.drawStats.map((stat) => (
                    <div key={stat._id} className="flex justify-between items-center">
                      <span className="text-gray-600">{stat._id}-Number Matches</span>
                      <div className="flex space-x-8">
                        <span className="font-medium">{stat.count} winners</span>
                        <span className="text-green-600 font-medium">
                          ${stat.totalPrize.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subscription</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Charity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Winnings</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                   </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {users.map((user) => (
                    <tr key={user._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div>
                          <div className="font-medium text-gray-900">{user.name}</div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {user.subscription === "active" ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {user.subscription || "Inactive"}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {user.charity?.name || "Not selected"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        ${user.totalWinnings?.toFixed(2) || "0.00"}
                      </td>
                      <td className="px-6 py-4 text-sm">
                        <button className="text-blue-600 hover:text-blue-800 mr-3">
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Draws Tab */}
        {activeTab === "draws" && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-bold">Draw Management</h3>
              <button
                onClick={() => {
                  setEditingDraw(null);
                  setDrawForm({ name: "", drawDate: "", registrationEndDate: "", drawType: "random" });
                  setShowDrawModal(true);
                }}
                className="bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Create Draw</span>
              </button>
            </div>

            <div className="space-y-4">
              {draws.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl">
                  <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">No draws created yet</p>
                  <button
                    onClick={() => setShowDrawModal(true)}
                    className="mt-4 text-rose-500 hover:text-rose-600"
                  >
                    Create your first draw
                  </button>
                </div>
              ) : (
                draws.map((draw) => (
                  <div key={draw._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{draw.name || `${draw.month} ${draw.year}`}</h3>
                            {getStatusBadge(draw.status)}
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Calendar className="w-4 h-4" />
                              <span>Draw: {draw.drawDate ? new Date(draw.drawDate).toLocaleDateString() : "TBD"}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>Reg Ends: {draw.registrationEndDate ? new Date(draw.registrationEndDate).toLocaleDateString() : "TBD"}</span>
                            </div>
                            <div className="flex items-center space-x-2 text-sm text-gray-600">
                              <Trophy className="w-4 h-4" />
                              <span>Type: {draw.drawType === "random" ? "Random" : "Algorithmic"}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons based on status */}
                      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-200">
                        {draw.status === "upcoming" && (
                          <>
                            <button
                              onClick={() => {
                                setEditingDraw(draw);
                                setDrawForm({
                                  name: draw.name,
                                  drawDate: draw.drawDate?.split("T")[0] || "",
                                  registrationEndDate: draw.registrationEndDate?.split("T")[0] || "",
                                  drawType: draw.drawType,
                                });
                                setShowDrawModal(true);
                              }}
                              className="px-3 py-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              <Edit2 className="w-4 h-4 inline mr-1" />
                              Edit
                            </button>
                            <button
                              onClick={() => openDraw(draw._id)}
                              className="px-3 py-1 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                            >
                              <Play className="w-4 h-4 inline mr-1" />
                              Open Registration
                            </button>
                            <button
                              onClick={() => deleteDraw(draw._id)}
                              className="px-3 py-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                              <Trash2 className="w-4 h-4 inline mr-1" />
                              Delete
                            </button>
                          </>
                        )}

                        {draw.status === "open" && (
                          <span className="text-sm text-gray-500">Registration is open - users can enter</span>
                        )}

                        {draw.status === "closed" && (
                          <button
                            onClick={() => simulateDraw(draw._id)}
                            disabled={simulating}
                            className="px-3 py-1 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                          >
                            <RefreshCw className={`w-4 h-4 inline mr-1 ${simulating ? "animate-spin" : ""}`} />
                            Run Simulation
                          </button>
                        )}

                        {draw.status === "simulated" && (
                          <button
                            onClick={() => publishDraw(draw._id)}
                            className="px-3 py-1 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                          >
                            <Send className="w-4 h-4 inline mr-1" />
                            Publish Results
                          </button>
                        )}
                      </div>

                      {/* Winners Display */}
                      {draw.status === "published" && draw.numbers && draw.numbers.length > 0 && (
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="bg-gray-50 rounded-lg p-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Winning Numbers:</p>
                            <div className="flex space-x-2 mb-4">
                              {draw.numbers.map((num, idx) => (
                                <div key={idx} className="w-10 h-10 bg-gradient-to-r from-rose-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                                  {num}
                                </div>
                              ))}
                            </div>
                            {draw.winners && draw.winners.length > 0 && (
                              <>
                                <p className="text-sm font-medium text-gray-700 mb-2">Winners:</p>
                                <div className="space-y-2">
                                  {draw.winners.map((winner, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-sm p-2 bg-white rounded">
                                      <span>{winner.userId?.name || "Anonymous"}</span>
                                      <span className="font-medium">{winner.matchCount}-Number Match</span>
                                      <span className="text-green-600">${winner.prizeAmount?.toFixed(2)}</span>
                                      <div className="flex space-x-2">
                                        {!winner.verified && (
                                          <button
                                            onClick={() => verifyWinner(draw._id, winner.userId._id)}
                                            className="text-blue-500 hover:text-blue-600"
                                          >
                                            Verify
                                          </button>
                                        )}
                                        {winner.verified && !winner.paid && (
                                          <button
                                            onClick={() => markPayout(draw._id, winner.userId._id)}
                                            className="text-green-500 hover:text-green-600"
                                          >
                                            Pay
                                          </button>
                                        )}
                                        {winner.verified && <CheckCircle className="w-4 h-4 text-green-500" />}
                                        {winner.paid && <DollarSign className="w-4 h-4 text-green-600" />}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Charities Tab */}
        {activeTab === "charities" && (
          <div className="space-y-6">
            <div className="flex justify-end">
              <button
                onClick={() => {
                  setEditingCharity(null);
                  setCharityForm({
                    name: "",
                    description: "",
                    shortDescription: "",
                    category: "other",
                    isFeatured: false,
                  });
                  setShowCharityModal(true);
                }}
                className="bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add Charity</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {charities.map((charity) => (
                <div key={charity._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                  <div className="relative h-48">
                    <img
                      src={charity.image || "/placeholder-charity.jpg"}
                      alt={charity.name}
                      className="w-full h-full object-cover"
                    />
                    {charity.isFeatured && (
                      <div className="absolute top-3 right-3 bg-yellow-500 text-white px-2 py-1 rounded-lg text-xs font-medium">
                        Featured
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-bold mb-2">{charity.name}</h3>
                    <p className="text-sm text-gray-600 mb-4">{charity.shortDescription}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-gray-500">{charity.category}</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => editCharity(charity)}
                          className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => deleteCharity(charity._id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Charity Modal */}
      {showCharityModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">
              {editingCharity ? "Edit Charity" : "Add New Charity"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Charity Name</label>
                <input
                  type="text"
                  value={charityForm.name}
                  onChange={(e) => setCharityForm({ ...charityForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Short Description</label>
                <input
                  type="text"
                  value={charityForm.shortDescription}
                  onChange={(e) => setCharityForm({ ...charityForm, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Full Description</label>
                <textarea
                  rows="3"
                  value={charityForm.description}
                  onChange={(e) => setCharityForm({ ...charityForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <select
                  value={charityForm.category}
                  onChange={(e) => setCharityForm({ ...charityForm, category: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="environment">Environment</option>
                  <option value="education">Education</option>
                  <option value="health">Health</option>
                  <option value="poverty">Poverty</option>
                  <option value="animals">Animals</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={charityForm.isFeatured}
                  onChange={(e) => setCharityForm({ ...charityForm, isFeatured: e.target.checked })}
                  className="w-4 h-4 text-rose-500"
                />
                <label className="text-sm font-medium text-gray-700">Featured Charity</label>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={saveCharity}
                className="flex-1 bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors"
              >
                {editingCharity ? "Update" : "Create"}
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

      {/* Draw Modal */}
      {showDrawModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {editingDraw ? "Edit Draw" : "Create New Draw"}
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Draw Name</label>
                <input
                  type="text"
                  value={drawForm.name}
                  onChange={(e) => setDrawForm({ ...drawForm, name: e.target.value })}
                  placeholder="e.g., March 2024 Jackpot"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Draw Date</label>
                <input
                  type="datetime-local"
                  value={drawForm.drawDate}
                  onChange={(e) => setDrawForm({ ...drawForm, drawDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Registration End Date</label>
                <input
                  type="datetime-local"
                  value={drawForm.registrationEndDate}
                  onChange={(e) => setDrawForm({ ...drawForm, registrationEndDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">Users can register until this date/time</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Draw Type</label>
                <select
                  value={drawForm.drawType}
                  onChange={(e) => setDrawForm({ ...drawForm, drawType: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
                >
                  <option value="random">Random (Lottery Style)</option>
                  <option value="algorithmic">Algorithmic (Based on Scores)</option>
                </select>
              </div>
            </div>
            <div className="flex space-x-3 mt-6">
              <button
                onClick={editingDraw ? updateDraw : createDraw}
                disabled={createDrawLoading}
                className="flex-1 bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {createDrawLoading ? "Creating..." : (editingDraw ? "Update" : "Create")}
              </button>
              <button
                onClick={() => {
                  setShowDrawModal(false);
                  setEditingDraw(null);
                  setCreateDrawLoading(false);
                }}
                className="flex-1 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}