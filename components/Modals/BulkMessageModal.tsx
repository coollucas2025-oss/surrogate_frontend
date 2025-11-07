import React, { useState, useEffect } from "react";
import { FaSearch, FaSpinner, FaFilter, FaUserShield } from "react-icons/fa";
import { toast } from "sonner";
import { bulkSendMessages } from "@/api/admin";

interface BulkMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedUsers: any[];
  userRole: string;
}

const BulkMessageModal: React.FC<BulkMessageModalProps> = ({
  isOpen,
  onClose,
  selectedUsers,
  userRole,
}) => {
  const [message, setMessage] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [senders, setSenders] = useState<any[]>([]);
  const [filteredSenders, setFilteredSenders] = useState<any[]>([]);
  const [selectedSender, setSelectedSender] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [adminSender, setAdminSender] = useState<any>({
    id: 0, // Special ID for admin
    email: "admin@findsurrogate.com",
    role: "ADMIN",
    firstName: "FindSurrogate",
    lastName: "Admin"
  });
  
  // Get available roles based on recipient role
  const getAvailableRoles = () => {
    if (userRole === "SURROGATE") {
      return ["PARENT", "AGENCY"];
    } else if (userRole === "PARENT") {
      return ["SURROGATE", "AGENCY"];
    } else if (userRole === "AGENCY") {
      return ["SURROGATE", "PARENT"];
    } else if (userRole === "AGENCY_REPRESENTED") {
      return ["AGENCY"];
    }
    return [];
  };
  
  const availableRoles = getAvailableRoles();

  // Fetch potential senders based on userRole
  useEffect(() => {
    if (!isOpen) return;

    const fetchSenders = async () => {
      setIsLoading(true);
      try {
        // Determine which roles to fetch based on the recipient role
        const rolesToFetch = getAvailableRoles();

        // Fetch users for each role
        const allSenders = [];
        for (const role of rolesToFetch) {
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users?role=${role}&limit=100`, {
            credentials: 'include'
          });
          
          if (response.ok) {
            const data = await response.json();
            if (data.users && Array.isArray(data.users)) {
              allSenders.push(...data.users);
            }
          }
        }

        setSenders(allSenders);
        setFilteredSenders(allSenders);
      } catch (error) {
        console.error("Error fetching senders:", error);
        toast.error("Failed to load potential senders");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSenders();
  }, [isOpen, userRole]);

  // Filter senders based on search term and role filter
  useEffect(() => {
    let filtered = [...senders];
    
    // Apply role filter if not "ALL"
    if (roleFilter !== "ALL") {
      filtered = filtered.filter(sender => sender.role === roleFilter);
    }
    
    // Apply search filter if provided
    if (searchTerm.trim()) {
      filtered = filtered.filter(sender => {
        const nameMatch = 
          (sender.firstName && sender.firstName.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (sender.lastName && sender.lastName.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (sender.name && sender.name.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const emailMatch = sender.email.toLowerCase().includes(searchTerm.toLowerCase());
        
        return nameMatch || emailMatch;
      });
    }

    setFilteredSenders(filtered);
  }, [searchTerm, senders, roleFilter]);

  // Handle sending the message
  const handleSendMessage = async () => {
    if (!selectedSender) {
      toast.error("Please select a sender");
      return;
    }

    if (!message.trim()) {
      toast.error("Please enter a message");
      return;
    }

    const userIds = selectedUsers.map(user => user.id);

    setIsSending(true);
    try {
      // If admin is selected, use a special admin ID
      const senderId = selectedSender.role === "ADMIN" ? 0 : selectedSender.id;
      
      // Replace template variables in the message for each user
      const personalizedMessages = selectedUsers.map(user => {
        let personalizedMessage = message;
        
        // Replace {name} with the appropriate name based on user role
        if (personalizedMessage.includes('{name}')) {
          let userName = '';
          
          if (user.role === 'PARENT' || user.role === 'SURROGATE') {
            // For Parent and Surrogate, use firstName
            userName = user.firstName || user.name || 'User';
          } else if (user.role === 'AGENCY') {
            // For Agency, use name
            userName = user.name || 'Agency';
          } else {
            // Fallback for other roles
            userName = user.firstName || user.name || user.email || 'User';
          }
          
          personalizedMessage = personalizedMessage.replace(/{name}/g, userName);
        }
        
        return {
          userId: user.id,
          message: personalizedMessage
        };
      });

      // Send personalized messages to each user
      const results = [];
      for (const personalizedMsg of personalizedMessages) {
        try {
          const result = await bulkSendMessages([personalizedMsg.userId], senderId, personalizedMsg.message);
          results.push(...result.results);
        } catch (error) {
          console.error(`Error sending message to user ${personalizedMsg.userId}:`, error);
          results.push({ success: false, error: error.message });
        }
      }

      const successCount = results.filter(r => r.success).length;
      toast.success(`Successfully sent messages to ${successCount} users`);
      onClose();
    } catch (error) {
      console.error("Error sending messages:", error);
      toast.error("Failed to send messages");
    } finally {
      setIsSending(false);
    }
  };

  // Format sender name based on role
  const formatSenderName = (sender) => {
    if (sender.role === "ADMIN") {
      return "FindSurrogate Admin";
    } else if (sender.role === "PARENT" || sender.role === "SURROGATE") {
      return `${sender.firstName || ""} ${sender.lastName || ""}`.trim();
    } else if (sender.role === "AGENCY") {
      return sender.name || "Unknown Agency";
    }
    return sender.email;
  };
  
  // Get display name for role filter dropdown
  const getRoleDisplayName = (role) => {
    if (role === "ALL") return "All";
    if (role === "PARENT") return "Parents";
    if (role === "SURROGATE") return "Surrogates";
    if (role === "AGENCY") return "Agencies";
    if (role === "ADMIN") return "Admin";
    return role;
  };

  // Check if admin should be shown based on search
  const showAdmin = !searchTerm.trim() || 
    "admin".includes(searchTerm.toLowerCase()) || 
    "findsurrogate".includes(searchTerm.toLowerCase()) || 
    "findsurrogate admin".includes(searchTerm.toLowerCase());

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-[600px] p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-semibold text-lightblack mb-4">
          Send Message to {selectedUsers.length} {userRole === "AGENCY_REPRESENTED" ? "Agency Represented Users" : `${userRole.toLowerCase()}s`}
        </h2>

        {/* Sender Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Select Sender
          </label>
          
          {/* Search and Filter Row */}
          <div className="flex items-center gap-2 mb-2">
            {/* Search Input */}
            <div className="relative flex-grow">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <FaSearch className="text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Role Filter Dropdown */}
            <div className="relative">
              <select
                className="appearance-none pl-3 pr-8 py-2 border border-gray-300 rounded-md bg-white text-gray-700"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="ALL">All</option>
                {availableRoles.map(role => (
                  <option key={role} value={role}>
                    {getRoleDisplayName(role)}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <FaFilter className="text-gray-400" />
              </div>
            </div>
          </div>

          {/* Sender List */}
          <div className="border border-gray-300 rounded-md max-h-[200px] overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <FaSpinner className="animate-spin text-primary mr-2" />
                <span>Loading senders...</span>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {/* Admin Option - Always at the top */}
                {showAdmin && (
                  <div
                    key="admin-sender"
                    className={`p-3 cursor-pointer hover:bg-gray-100 ${
                      selectedSender?.role === "ADMIN" ? "bg-blue-50 border-l-4 border-primary" : ""
                    } bg-gray-50`}
                    onClick={() => setSelectedSender(adminSender)}
                  >
                    <div className="font-medium flex items-center">
                      <FaUserShield className="text-primary mr-2" />
                      FindSurrogate Admin
                    </div>
                    <div className="text-sm text-gray-500">{adminSender.email}</div>
                    <div className="text-xs text-gray-400">
                      Admin (System Account)
                    </div>
                  </div>
                )}
                
                {/* Divider between Admin and regular users */}
                {showAdmin && filteredSenders.length > 0 && (
                  <div className="py-1 px-3 bg-gray-100 text-xs text-gray-500">
                    User Accounts
                  </div>
                )}
                
                {/* Regular Users */}
                {filteredSenders.length === 0 && !showAdmin ? (
                  <div className="p-4 text-center text-gray-500">
                    No senders found
                  </div>
                ) : (
                  filteredSenders.map((sender) => (
                    <div
                      key={sender.id}
                      className={`p-3 cursor-pointer hover:bg-gray-100 ${
                        selectedSender?.id === sender.id ? "bg-blue-50 border-l-4 border-primary" : ""
                      }`}
                      onClick={() => setSelectedSender(sender)}
                    >
                      <div className="font-medium">{formatSenderName(sender)}</div>
                      <div className="text-sm text-gray-500">{sender.email}</div>
                      <div className="text-xs text-gray-400">
                        {sender.role === "PARENT"
                          ? "Parent"
                          : sender.role === "SURROGATE"
                          ? "Surrogate"
                          : sender.role === "AGENCY"
                          ? "Agency"
                          : sender.role}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
          
          {/* Selected Sender Display */}
          {selectedSender && (
            <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-md">
              <div className="text-sm font-medium">Selected Sender:</div>
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-medium">{formatSenderName(selectedSender)}</div>
                  <div className="text-xs text-gray-500">{selectedSender.email}</div>
                </div>
                <button 
                  className="text-gray-500 hover:text-red-500"
                  onClick={() => setSelectedSender(null)}
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Message Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message
          </label>
          <div className="mb-2">
            <p className="text-xs text-gray-500 mb-1">
              Use {'{name}'} to personalize your message for each recipient
            </p>
            <p className="text-xs text-gray-400">
              Example: &quot;Hi {'{name}'}, thank you for your interest!&quot; will become &quot;Hi John, thank you for your interest!&quot; for John
            </p>
          </div>
          <textarea
            className="w-full border border-gray-300 rounded-md p-2 min-h-[120px]"
            placeholder="Type your message here... Use {name} to personalize for each recipient"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>

        {/* Buttons */}
        <div className="flex justify-end space-x-3">
          <button
          aria-label="Cancel"
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700"
            disabled={isSending}
          >
            Cancel
          </button>
          <button
          aria-label="Send message"
            onClick={handleSendMessage}
            className="px-4 py-2 bg-primary text-white rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
            disabled={isSending || !selectedSender || !message.trim()}
          >
            {isSending ? (
              <>
                <FaSpinner className="animate-spin inline mr-2" />
                Sending...
              </>
            ) : (
              "Send Message"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default BulkMessageModal; 