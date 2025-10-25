'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, FileText, Shield, CheckCircle, AlertCircle } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';

interface AddCredentialModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (credential: any) => void;
}

export function AddCredentialModal({ isOpen, onClose, onSuccess }: AddCredentialModalProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    type: '',
    issuer: '',
    description: '',
    files: [] as File[]
  });
  const [loading, setLoading] = useState(false);

  const credentialTypes = [
    { id: 'identity', name: 'Identity Document', description: 'Passport, Driver\'s License, ID Card' },
    { id: 'education', name: 'Education Certificate', description: 'Diploma, Degree, Certification' },
    { id: 'employment', name: 'Employment Verification', description: 'Job Letter, Contract, Payslip' },
    { id: 'address', name: 'Address Proof', description: 'Utility Bill, Bank Statement' },
    { id: 'income', name: 'Income Verification', description: 'Tax Return, Salary Certificate' },
    { id: 'kyc', name: 'KYC Document', description: 'Know Your Customer verification' }
  ];

  const trustedIssuers = [
    { id: 'gov-id', name: 'Government ID Authority', verified: true },
    { id: 'edu-board', name: 'Education Board', verified: true },
    { id: 'bank-verify', name: 'Banking Verification Service', verified: true },
    { id: 'employer-net', name: 'Employer Network', verified: false },
    { id: 'custom', name: 'Custom Issuer', verified: false }
  ];

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'application/pdf': ['.pdf']
    },
    maxFiles: 3,
    maxSize: 10 * 1024 * 1024, // 10MB
    onDrop: (acceptedFiles) => {
      setFormData(prev => ({ ...prev, files: acceptedFiles }));
    }
  });

  const handleSubmit = async () => {
    if (!formData.type || !formData.issuer) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Simulate credential submission
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const newCredential = {
        id: `cred-${Date.now()}`,
        type: formData.type,
        issuer: formData.issuer,
        status: 'pending',
        submittedAt: new Date().toISOString()
      };

      toast.success('Credential submitted for verification!');
      onSuccess?.(newCredential);
      onClose();
      resetForm();
    } catch (error) {
      console.error('Submit credential error:', error);
      toast.error('Failed to submit credential. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStep(1);
    setFormData({
      type: '',
      issuer: '',
      description: '',
      files: []
    });
  };

  const handleClose = () => {
    onClose();
    resetForm();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative bg-white dark:bg-dark-800 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-dark-700">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 dark:bg-primary-900/20 rounded-lg">
                <Shield className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Add New Credential
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  Step {step} of 3
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Progress Bar */}
          <div className="px-6 py-2">
            <div className="flex space-x-2">
              {[1, 2, 3].map((stepNum) => (
                <div
                  key={stepNum}
                  className={`flex-1 h-2 rounded-full ${
                    stepNum <= step
                      ? 'bg-primary-600'
                      : 'bg-gray-200 dark:bg-dark-600'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Select Credential Type
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {credentialTypes.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setFormData(prev => ({ ...prev, type: type.id }))}
                        className={`p-4 border rounded-lg text-left transition-all ${
                          formData.type === type.id
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-dark-600 hover:border-gray-300'
                        }`}
                      >
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {type.name}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {type.description}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Choose Issuer
                  </h3>
                  <div className="space-y-3">
                    {trustedIssuers.map((issuer) => (
                      <button
                        key={issuer.id}
                        onClick={() => setFormData(prev => ({ ...prev, issuer: issuer.id }))}
                        className={`w-full p-4 border rounded-lg text-left transition-all ${
                          formData.issuer === issuer.id
                            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-dark-600 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900 dark:text-white">
                              {issuer.name}
                            </h4>
                          </div>
                          {issuer.verified && (
                            <div className="flex items-center space-x-1 text-green-600">
                              <CheckCircle className="h-4 w-4" />
                              <span className="text-xs">Verified</span>
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Additional information about this credential..."
                    className="input h-24 resize-none"
                  />
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                    Upload Documents
                  </h3>
                  
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                      isDragActive
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                        : 'border-gray-300 dark:border-dark-600 hover:border-gray-400'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-300 mb-2">
                      {isDragActive
                        ? 'Drop the files here...'
                        : 'Drag & drop files here, or click to select'}
                    </p>
                    <p className="text-sm text-gray-500">
                      Supports: PNG, JPG, PDF (max 10MB each)
                    </p>
                  </div>

                  {formData.files.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        Selected Files:
                      </h4>
                      {formData.files.map((file, index) => (
                        <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-dark-700 rounded-lg">
                          <FileText className="h-5 w-5 text-gray-500" />
                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {file.name}
                          </span>
                          <span className="text-xs text-gray-500">
                            ({(file.size / 1024 / 1024).toFixed(2)} MB)
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex items-start space-x-2">
                    <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      <p className="font-medium mb-1">Privacy Notice</p>
                      <p>Your documents will be encrypted and stored securely. Only you and the selected issuer will have access to verify the credentials.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-dark-700">
            <button
              onClick={() => step > 1 ? setStep(step - 1) : handleClose()}
              className="btn-ghost"
              disabled={loading}
            >
              {step > 1 ? 'Back' : 'Cancel'}
            </button>

            <div className="flex space-x-3">
              {step < 3 ? (
                <button
                  onClick={() => setStep(step + 1)}
                  disabled={
                    (step === 1 && !formData.type) ||
                    (step === 2 && !formData.issuer)
                  }
                  className="btn-primary"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={handleSubmit}
                  disabled={loading || formData.files.length === 0}
                  className="btn-primary"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                      <span>Submitting...</span>
                    </div>
                  ) : (
                    'Submit Credential'
                  )}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}