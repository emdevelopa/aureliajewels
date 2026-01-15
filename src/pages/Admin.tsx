import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Diamond, Search, LogOut, Loader2, Eye, Trash2, Filter, X, ChevronDown, ChevronUp } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface Application {
  id: string;
  created_at: string;
  full_name: string;
  stage_name: string | null;
  instagram: string;
  email: string;
  phone: string;
  street_address: string;
  city_country: string;
  bank_name: string | null;
  check_name: string | null;
  ssn: string;
  salary_allowance: string[] | null;
  collaboration_type: string[] | null;
  compensation_type: string[] | null;
  content_rights_agreed: boolean;
  signature_data: string | null;
  signature_date: string;
  confirm_accuracy: boolean;
  id_front_url: string | null;
  id_back_url: string | null;
}

const Admin: React.FC = () => {
  const { user, isAdmin, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  
  const [applications, setApplications] = useState<Application[]>([]);
  const [filteredApplications, setFilteredApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [collaborationFilter, setCollaborationFilter] = useState<string>('');
  const [compensationFilter, setCompensationFilter] = useState<string>('');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user && isAdmin) {
      fetchApplications();
    }
  }, [user, isAdmin]);

  useEffect(() => {
    let filtered = applications;
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(app =>
        app.full_name.toLowerCase().includes(term) ||
        app.email.toLowerCase().includes(term) ||
        app.instagram.toLowerCase().includes(term) ||
        (app.stage_name && app.stage_name.toLowerCase().includes(term))
      );
    }
    
    if (collaborationFilter) {
      filtered = filtered.filter(app =>
        app.collaboration_type?.includes(collaborationFilter)
      );
    }
    
    if (compensationFilter) {
      filtered = filtered.filter(app =>
        app.compensation_type?.includes(compensationFilter)
      );
    }
    
    setFilteredApplications(filtered);
  }, [searchTerm, applications, collaborationFilter, compensationFilter]);

  const fetchApplications = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to load applications');
    } else {
      setApplications(data || []);
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('applications')
      .delete()
      .eq('id', id);
    
    if (error) {
      toast.error('Failed to delete application');
    } else {
      toast.success('Application deleted');
      setApplications(applications.filter(app => app.id !== id));
    }
    setDeleteId(null);
  };

  const toggleRow = (id: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="luxury-section max-w-md text-center">
          <Diamond className="w-12 h-12 mx-auto text-primary mb-4" />
          <h2 className="text-xl font-serif font-semibold mb-2">Access Denied</h2>
          <p className="text-muted-foreground mb-4">
            You don't have admin privileges. Please contact an administrator.
          </p>
          <button
            onClick={handleSignOut}
            className="text-primary hover:underline flex items-center gap-2 mx-auto"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Diamond className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-serif font-semibold">
              <span className="shimmer-text">AURELIA JEWELS</span>
            </h1>
            <span className="text-muted-foreground text-sm">Admin Dashboard</span>
          </div>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Search and Filters */}
        <div className="luxury-section mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name, email, or Instagram..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="luxury-input w-full pl-10"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
                showFilters ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:border-primary'
              }`}
            >
              <Filter className="w-4 h-4" />
              Filters
              {(collaborationFilter || compensationFilter) && (
                <span className="bg-primary-foreground text-primary w-5 h-5 rounded-full text-xs flex items-center justify-center">
                  {(collaborationFilter ? 1 : 0) + (compensationFilter ? 1 : 0)}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-4">
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Collaboration Type</label>
                <select
                  value={collaborationFilter}
                  onChange={(e) => setCollaborationFilter(e.target.value)}
                  className="luxury-input"
                >
                  <option value="">All</option>
                  <option value="gifted">Gifted Product</option>
                  <option value="longterm">Long-Term Partnership</option>
                </select>
              </div>
              <div>
                <label className="block text-sm text-muted-foreground mb-1">Compensation Type</label>
                <select
                  value={compensationFilter}
                  onChange={(e) => setCompensationFilter(e.target.value)}
                  className="luxury-input"
                >
                  <option value="">All</option>
                  <option value="monetary">Monetary</option>
                  <option value="product">Product</option>
                  <option value="commission">Commission</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
              {(collaborationFilter || compensationFilter) && (
                <button
                  onClick={() => {
                    setCollaborationFilter('');
                    setCompensationFilter('');
                  }}
                  className="self-end flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results count */}
        <p className="text-sm text-muted-foreground mb-4">
          {filteredApplications.length} application{filteredApplications.length !== 1 ? 's' : ''} found
        </p>

        {/* Applications List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="luxury-section text-center py-12">
            <Diamond className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No applications found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplications.map((app) => (
              <div key={app.id} className="luxury-section">
                <div 
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => toggleRow(app.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-foreground truncate">{app.full_name}</h3>
                      {app.stage_name && (
                        <span className="text-sm text-muted-foreground">({app.stage_name})</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                      <span>{app.instagram}</span>
                      <span>{app.email}</span>
                      <span>{new Date(app.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedApplication(app);
                      }}
                      className="p-2 text-muted-foreground hover:text-primary transition-colors"
                      title="View details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteId(app.id);
                      }}
                      className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    {expandedRows.has(app.id) ? (
                      <ChevronUp className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>
                </div>

                {expandedRows.has(app.id) && (
                  <div className="mt-4 pt-4 border-t border-border grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Phone:</span> {app.phone}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Location:</span> {app.city_country}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Collaboration:</span>{' '}
                      {app.collaboration_type?.join(', ') || 'None specified'}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Compensation:</span>{' '}
                      {app.compensation_type?.join(', ') || 'None specified'}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Salary Preference:</span>{' '}
                      {app.salary_allowance?.join(', ') || 'None specified'}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Content Rights:</span>{' '}
                      {app.content_rights_agreed ? 'Agreed' : 'Not agreed'}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* View Details Dialog */}
      {selectedApplication && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-2xl border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between">
              <h2 className="text-lg font-serif font-semibold">Application Details</h2>
              <button
                onClick={() => setSelectedApplication(null)}
                className="p-2 hover:bg-secondary rounded-lg transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Personal Info */}
              <div>
                <h3 className="font-semibold text-primary mb-3">Influencer Information</h3>
                <div className="grid md:grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Full Name:</span> {selectedApplication.full_name}</div>
                  <div><span className="text-muted-foreground">Stage Name:</span> {selectedApplication.stage_name || 'N/A'}</div>
                  <div><span className="text-muted-foreground">Instagram:</span> {selectedApplication.instagram}</div>
                  <div><span className="text-muted-foreground">Email:</span> {selectedApplication.email}</div>
                  <div><span className="text-muted-foreground">Phone:</span> {selectedApplication.phone}</div>
                  <div><span className="text-muted-foreground">Address:</span> {selectedApplication.street_address}</div>
                  <div><span className="text-muted-foreground">City/Country:</span> {selectedApplication.city_country}</div>
                  <div><span className="text-muted-foreground">Bank:</span> {selectedApplication.bank_name || 'N/A'}</div>
                  <div><span className="text-muted-foreground">Check Name:</span> {selectedApplication.check_name || 'N/A'}</div>
                  <div><span className="text-muted-foreground">SSN:</span> {selectedApplication.ssn}</div>
                </div>
              </div>

              {/* Preferences */}
              <div>
                <h3 className="font-semibold text-primary mb-3">Partnership Preferences</h3>
                <div className="grid md:grid-cols-2 gap-3 text-sm">
                  <div><span className="text-muted-foreground">Salary:</span> {selectedApplication.salary_allowance?.join(', ') || 'N/A'}</div>
                  <div><span className="text-muted-foreground">Collaboration:</span> {selectedApplication.collaboration_type?.join(', ') || 'N/A'}</div>
                  <div><span className="text-muted-foreground">Compensation:</span> {selectedApplication.compensation_type?.join(', ') || 'N/A'}</div>
                </div>
              </div>

              {/* Agreement */}
              <div>
                <h3 className="font-semibold text-primary mb-3">Agreement</h3>
                <div className="text-sm space-y-2">
                  <div><span className="text-muted-foreground">Content Rights:</span> {selectedApplication.content_rights_agreed ? '✓ Agreed' : '✗ Not agreed'}</div>
                  <div><span className="text-muted-foreground">Accuracy Confirmed:</span> {selectedApplication.confirm_accuracy ? '✓ Yes' : '✗ No'}</div>
                  <div><span className="text-muted-foreground">Signature Date:</span> {new Date(selectedApplication.signature_date).toLocaleDateString()}</div>
                  {selectedApplication.signature_data && (
                    <div>
                      <span className="text-muted-foreground">Signature:</span>
                      <img src={selectedApplication.signature_data} alt="Signature" className="mt-2 border border-border rounded-lg max-w-xs" />
                    </div>
                  )}
                </div>
              </div>

              {/* Documents */}
              {(selectedApplication.id_front_url || selectedApplication.id_back_url) && (
                <div>
                  <h3 className="font-semibold text-primary mb-3">Documents</h3>
                  <div className="flex gap-4">
                    {selectedApplication.id_front_url && (
                      <a href={selectedApplication.id_front_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">
                        View ID Front
                      </a>
                    )}
                    {selectedApplication.id_back_url && (
                      <a href={selectedApplication.id_back_url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline text-sm">
                        View ID Back
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Application?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. The application will be permanently deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && handleDelete(deleteId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default Admin;
