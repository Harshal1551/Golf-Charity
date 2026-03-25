import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import { toast } from "react-hot-toast";
import { 
  Trophy, Calendar, Users, Award, 
  CheckCircle, Clock, UserPlus, UserMinus, AlertCircle, TrendingUp,
  XCircle, Circle
} from "lucide-react";

export default function Draws() {
  const [draws, setDraws] = useState([]);
  const [userDraws, setUserDraws] = useState([]);
  const [latestDraw, setLatestDraw] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch all draws
      let allDrawsData = [];
      try {
        const allDrawsRes = await API.get("/draw");
        allDrawsData = allDrawsRes.data || [];
        console.log("All draws loaded:", allDrawsData.length);
      } catch (err) {
        console.error("All draws fetch error:", err);
      }
      
      // Fetch user registered draws
      let userDrawsData = [];
      try {
        const userDrawsRes = await API.get("/draw/user/registered");
        userDrawsData = userDrawsRes.data || [];
        console.log("User registered draws loaded:", userDrawsData.length);
      } catch (err) {
        console.error("User draws fetch error:", err);
        userDrawsData = [];
      }
      
      // Fetch latest draw
      let latestDrawData = null;
      try {
        const latestDrawRes = await API.get("/draw/latest");
        latestDrawData = latestDrawRes.data;
      } catch (err) {
        console.error("Latest draw fetch error:", err);
      }
      
      // Fetch user data
      let userData = null;
      try {
        const userRes = await API.get("/auth/me");
        userData = userRes.data;
      } catch (err) {
        console.error("User fetch error:", err);
      }
      
      setDraws(allDrawsData);
      setUserDraws(userDrawsData);
      setLatestDraw(latestDrawData);
      setUser(userData);
    } catch (err) {
      console.error("General fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  const registerForDraw = async (drawId) => {
    if (!user?.subscription || user.subscription !== "active") {
      toast.error("Active subscription required to participate in draws");
      return;
    }
    
    if (!user?.scores || user.scores.length < 5) {
      toast.error("You need at least 5 scores to participate. Please add scores in your dashboard.");
      return;
    }
    
    setRegistering(true);
    try {
      await API.post(`/draw/${drawId}/register`);
      toast.success("Successfully registered for the draw!");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to register");
    } finally {
      setRegistering(false);
    }
  };

  const unregisterFromDraw = async (drawId) => {
    setRegistering(true);
    try {
      await API.post(`/draw/${drawId}/unregister`);
      toast.success("Successfully unregistered from the draw");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.msg || "Failed to unregister");
    } finally {
      setRegistering(false);
    }
  };

  const isUserRegistered = (drawId) => {
    return userDraws.some(draw => draw._id === drawId);
  };

  const getDrawStatus = (draw) => {
    if (draw.status === "published") {
      return { text: "Completed", color: "bg-green-100 text-green-800", icon: CheckCircle };
    }
    if (draw.status === "open") {
      const now = new Date();
      const regEnd = new Date(draw.registrationEndDate);
      if (now > regEnd) {
        return { text: "Registration Closed", color: "bg-red-100 text-red-800", icon: XCircle };
      }
      return { text: "Open for Registration", color: "bg-green-100 text-green-800", icon: UserPlus };
    }
    if (draw.status === "upcoming") {
      return { text: "Coming Soon", color: "bg-blue-100 text-blue-800", icon: Clock };
    }
    if (draw.status === "simulated") {
      return { text: "Results Pending", color: "bg-yellow-100 text-yellow-800", icon: TrendingUp };
    }
    if (draw.status === "closed") {
      return { text: "Registration Closed", color: "bg-red-100 text-red-800", icon: XCircle };
    }
    return { text: draw.status || "Unknown", color: "bg-gray-100 text-gray-800", icon: Circle };
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading draws...</p>
          </div>
        </div>
      </div>
    );
  }

  const openDraws = draws.filter(d => d.status === "open" || d.status === "upcoming");
  const completedDraws = draws.filter(d => d.status === "published" || d.status === "simulated");

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-rose-500 via-orange-500 to-yellow-500 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Monthly Draws</h1>
          <p className="text-xl opacity-90 max-w-2xl">
            Register for upcoming draws, track your participation, and check results
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Latest Draw Section */}
        {latestDraw && latestDraw.numbers && latestDraw.numbers.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <Trophy className="w-6 h-6 text-yellow-500 mr-2" />
              Latest Draw Results
            </h2>
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-6 text-white">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <p className="text-sm opacity-90">Draw</p>
                    <p className="text-2xl font-bold">{latestDraw.name || `${latestDraw.month} ${latestDraw.year}`}</p>
                  </div>
                  <div>
                    <p className="text-sm opacity-90">Winning Numbers</p>
                    <div className="flex space-x-2 mt-1">
                      {latestDraw.numbers.map((num, idx) => (
                        <div key={idx} className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-xl font-bold">
                          {num}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm opacity-90">Status</p>
                    <span className="inline-flex items-center px-3 py-1 bg-white bg-opacity-20 rounded-full text-sm">
                      Published
                    </span>
                  </div>
                </div>
              </div>

              {latestDraw.prizePool && (
                <div className="p-6 border-b border-gray-200">
                  <h3 className="text-lg font-bold mb-4">Prize Pool Distribution</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-lg p-4 text-white">
                      <p className="text-sm opacity-90">5-Number Match</p>
                      <p className="text-2xl font-bold">${latestDraw.prizePool?.tier5?.toLocaleString() || "0"}</p>
                      <p className="text-xs opacity-75">40% of pool + Jackpot</p>
                    </div>
                    <div className="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg p-4 text-white">
                      <p className="text-sm opacity-90">4-Number Match</p>
                      <p className="text-2xl font-bold">${latestDraw.prizePool?.tier4?.toLocaleString() || "0"}</p>
                      <p className="text-xs opacity-75">35% of pool</p>
                    </div>
                    <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-4 text-white">
                      <p className="text-sm opacity-90">3-Number Match</p>
                      <p className="text-2xl font-bold">${latestDraw.prizePool?.tier3?.toLocaleString() || "0"}</p>
                      <p className="text-xs opacity-75">25% of pool</p>
                    </div>
                  </div>
                </div>
              )}

              {latestDraw.winners && latestDraw.winners.length > 0 && (
                <div className="p-6">
                  <h3 className="text-lg font-bold mb-4">Winners</h3>
                  <div className="space-y-3">
                    {latestDraw.winners.map((winner, idx) => {
                      const isCurrentUser = winner.userId?._id === user?._id;
                      return (
                        <div key={idx} className={`p-4 rounded-lg ${isCurrentUser ? "bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200" : "bg-gray-50"}`}>
                          <div className="flex justify-between items-center flex-wrap gap-4">
                            <div>
                              <div className="flex items-center space-x-2">
                                <Award className="w-5 h-5 text-yellow-500" />
                                <span className="font-semibold">{winner.userId?.name || "Anonymous"}{isCurrentUser && " (You)"}</span>
                              </div>
                              <p className="text-sm text-gray-600 mt-1">{winner.matchCount}-Number Match</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xl font-bold text-green-600">${winner.prizeAmount?.toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Active & Upcoming Draws Section */}
        {openDraws.length > 0 && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Active & Upcoming Draws</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {openDraws.map((draw) => {
                const registered = isUserRegistered(draw._id);
                const regEndDate = new Date(draw.registrationEndDate);
                const drawDate = new Date(draw.drawDate);
                const isRegistrationOpen = draw.status === "open" && new Date() < regEndDate;
                const statusInfo = getDrawStatus(draw);
                const StatusIcon = statusInfo.icon;
                
                return (
                  <div key={draw._id} className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-900">{draw.name}</h3>
                          <p className="text-sm text-gray-500 mt-1">
                            Draw #{draw.month} {draw.year}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${statusInfo.color}`}>
                          <StatusIcon className="w-3 h-3" />
                          <span>{statusInfo.text}</span>
                        </span>
                      </div>

                      <div className="space-y-3 mb-6">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="w-4 h-4 mr-2" />
                          <span>Draw Date: {drawDate.toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Clock className="w-4 h-4 mr-2" />
                          <span>Registration Ends: {regEndDate.toLocaleDateString()}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600">
                          <Users className="w-4 h-4 mr-2" />
                          <span>{draw.participants?.length || 0} participants registered</span>
                        </div>
                      </div>

                      {isRegistrationOpen && (
                        <div className="mt-4">
                          {!registered ? (
                            <button
                              onClick={() => registerForDraw(draw._id)}
                              disabled={registering}
                              className="w-full bg-gradient-to-r from-rose-500 to-orange-500 text-white px-4 py-2 rounded-lg hover:shadow-lg flex items-center justify-center space-x-2 disabled:opacity-50"
                            >
                              <UserPlus className="w-4 h-4" />
                              <span>Register for Draw</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => unregisterFromDraw(draw._id)}
                              disabled={registering}
                              className="w-full border-2 border-red-500 text-red-500 px-4 py-2 rounded-lg hover:bg-red-50 flex items-center justify-center space-x-2 disabled:opacity-50"
                            >
                              <UserMinus className="w-4 h-4" />
                              <span>Unregister</span>
                            </button>
                          )}
                        </div>
                      )}
                      
                      {draw.status === "upcoming" && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="text-sm text-blue-700">Registration opens soon</span>
                        </div>
                      )}
                      
                      {registered && isRegistrationOpen && (
                        <div className="mt-3 p-2 bg-green-50 rounded-lg">
                          <p className="text-xs text-green-700 text-center">✓ You are registered for this draw</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Past Draws Section */}
        {completedDraws.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Past Draws</h2>
            <div className="space-y-4">
              {completedDraws.map((draw) => {
                const userWinnings = draw.winners?.find(w => w.userId?._id === user?._id);
                return (
                  <div key={draw._id} className="bg-white rounded-xl shadow-sm p-6">
                    <div className="flex justify-between items-start flex-wrap gap-4 mb-4">
                      <div>
                        <h3 className="text-lg font-bold text-gray-900">{draw.name || `${draw.month} ${draw.year}`}</h3>
                        <p className="text-sm text-gray-500">{draw.drawDate ? new Date(draw.drawDate).toLocaleDateString() : "Date TBD"}</p>
                      </div>
                      {userWinnings && (
                        <div className="bg-green-100 px-3 py-1 rounded-lg">
                          <p className="text-sm text-green-700 font-medium">You won ${userWinnings.prizeAmount?.toLocaleString()}!</p>
                          <p className="text-xs text-green-600">{userWinnings.matchCount}-Number Match</p>
                        </div>
                      )}
                    </div>
                    
                    {draw.numbers && draw.numbers.length > 0 && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600 mb-2">Winning Numbers:</p>
                        <div className="flex space-x-2">
                          {draw.numbers.map((num, idx) => (
                            <div key={idx} className="w-10 h-10 bg-gradient-to-r from-rose-500 to-orange-500 rounded-full flex items-center justify-center text-white font-bold">
                              {num}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">5-Number Match</p>
                        <p className="font-semibold">${draw.prizePool?.tier5?.toLocaleString() || "0"}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">4-Number Match</p>
                        <p className="font-semibold">${draw.prizePool?.tier4?.toLocaleString() || "0"}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">3-Number Match</p>
                        <p className="font-semibold">${draw.prizePool?.tier3?.toLocaleString() || "0"}</p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-sm text-gray-500">
                        {draw.participants?.length || 0} participants • 
                        {draw.winners?.length || 0} winners
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {draws.length === 0 && (
          <div className="text-center py-12">
            <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No draws available yet</p>
            <p className="text-sm text-gray-400 mt-2">Check back soon for upcoming draws!</p>
          </div>
        )}
      </div>
    </div>
  );
}