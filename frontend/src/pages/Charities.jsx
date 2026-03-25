import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import { toast } from "react-hot-toast";
import { Heart, MapPin, Globe, Mail, Phone, ExternalLink, Filter, Search } from "lucide-react";

export default function Charities() {
  const [charities, setCharities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCharity, setSelectedCharity] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [userCharity, setUserCharity] = useState(null);
  const [charityPercentage, setCharityPercentage] = useState(10);
  const [showSelectModal, setShowSelectModal] = useState(false);

  const categories = [
    { id: "all", label: "All", icon: Heart },
    { id: "environment", label: "Environment", icon: Heart },
    { id: "education", label: "Education", icon: Heart },
    { id: "health", label: "Health", icon: Heart },
    { id: "poverty", label: "Poverty", icon: Heart },
    { id: "animals", label: "Animals", icon: Heart },
    { id: "other", label: "Other", icon: Heart },
  ];

  useEffect(() => {
    fetchCharities();
    fetchUserData();
  }, []);

  const fetchCharities = async () => {
    try {
      const res = await API.get("/charity");
      setCharities(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load charities");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserData = async () => {
    try {
      const res = await API.get("/users/dashboard");
      if (res.data.charity) {
        setUserCharity(res.data.charity);
        setCharityPercentage(res.data.charityPercentage);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectCharity = async (charityId, percentage) => {
    try {
      await API.post("/users/select-charity", {
        charityId,
        percentage: percentage || charityPercentage,
      });
      toast.success("Charity selected successfully!");
      fetchUserData();
      setShowSelectModal(false);
      setSelectedCharity(null);
    } catch (err) {
      toast.error("Failed to select charity");
    }
  };

  const updatePercentage = async (percentage) => {
    try {
      await API.put("/users/charity-percentage", { percentage });
      setCharityPercentage(percentage);
      toast.success("Contribution percentage updated!");
      if (userCharity) {
        await selectCharity(userCharity._id, percentage);
      }
    } catch (err) {
      toast.error("Failed to update percentage");
    }
  };

  const filteredCharities = charities.filter((charity) => {
    const matchesSearch = charity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         charity.shortDescription.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || charity.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div>
        <Navbar />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading charities...</p>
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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Make a Difference
          </h1>
          <p className="text-xl opacity-90 max-w-2xl">
            Choose a charity to support with your subscription. Your contribution helps create lasting impact.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Current Selection */}
        {userCharity && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 mb-8 border border-green-200">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                  <Heart className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-green-700 font-medium">Your Supported Charity</p>
                  <h3 className="text-xl font-bold text-green-900">{userCharity.name}</h3>
                  <p className="text-sm text-green-700 mt-1">
                    You contribute {charityPercentage}% of your subscription
                  </p>
                </div>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowSelectModal(true)}
                  className="px-4 py-2 bg-white text-green-700 rounded-lg hover:bg-green-50 transition-colors border border-green-300"
                >
                  Change Charity
                </button>
                <button
                  onClick={() => {
                    const newPercentage = prompt("Enter contribution percentage (10-100):", charityPercentage);
                    if (newPercentage && newPercentage >= 10 && newPercentage <= 100) {
                      updatePercentage(parseInt(newPercentage));
                    }
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Adjust Percentage
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Search and Filter */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search charities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`px-4 py-2 rounded-lg whitespace-nowrap transition-colors ${
                    selectedCategory === category.id
                      ? "bg-rose-500 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Charities Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCharities.map((charity) => (
            <div
              key={charity._id}
              className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1"
            >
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
                {userCharity?._id === charity._id && (
                  <div className="absolute top-3 left-3 bg-green-500 text-white px-2 py-1 rounded-lg text-xs font-medium">
                    Selected
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-2">{charity.name}</h3>
                <p className="text-gray-600 text-sm mb-4">{charity.shortDescription}</p>
                <div className="space-y-2 mb-4">
                  {charity.location && (
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>{charity.location}</span>
                    </div>
                  )}
                  {charity.website && (
                    <a
                      href={charity.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center text-sm text-blue-500 hover:text-blue-600"
                    >
                      <Globe className="w-4 h-4 mr-2" />
                      <span>Visit Website</span>
                      <ExternalLink className="w-3 h-3 ml-1" />
                    </a>
                  )}
                </div>
                <button
                  onClick={() => {
                    setSelectedCharity(charity);
                    setShowSelectModal(true);
                  }}
                  disabled={userCharity?._id === charity._id}
                  className={`w-full py-2 rounded-lg transition-colors ${
                    userCharity?._id === charity._id
                      ? "bg-green-100 text-green-700 cursor-default"
                      : "bg-rose-500 text-white hover:bg-rose-600"
                  }`}
                >
                  {userCharity?._id === charity._id ? "Currently Supporting" : "Select This Charity"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredCharities.length === 0 && (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No charities found matching your criteria</p>
          </div>
        )}
      </div>

      {/* Select Charity Modal */}
      {showSelectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">
              {selectedCharity ? "Confirm Selection" : "Select a Charity"}
            </h3>
            {selectedCharity ? (
              <div>
                <div className="mb-4">
                  <p className="text-gray-700">
                    You are about to support:
                  </p>
                  <p className="font-bold text-lg text-gray-900 mt-1">{selectedCharity.name}</p>
                  <p className="text-sm text-gray-600 mt-2">{selectedCharity.description}</p>
                </div>
                <div className="mb-4">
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
                    {charityPercentage}% of your subscription will go to this charity
                  </p>
                </div>
              </div>
            ) : (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Choose a charity to support
                </label>
                <select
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
            )}
            <div className="flex space-x-3 mt-6">
              {selectedCharity && (
                <button
                  onClick={() => selectCharity(selectedCharity._id, charityPercentage)}
                  className="flex-1 bg-rose-500 text-white px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors"
                >
                  Confirm Selection
                </button>
              )}
              <button
                onClick={() => {
                  setShowSelectModal(false);
                  setSelectedCharity(null);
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