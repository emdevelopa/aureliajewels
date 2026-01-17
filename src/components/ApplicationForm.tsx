import React, { useState } from "react";
import { Diamond, Shield, FileCheck, Send, Loader2 } from "lucide-react";
import FormInput from "./FormInput";
import CheckboxGroup from "./CheckboxGroup";
import FileUpload from "./FileUpload";
import SignaturePad from "./SignaturePad";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const ApplicationForm: React.FC = () => {
  const [formData, setFormData] = useState({
    fullName: "",
    stageName: "",
    instagram: "",
    email: "",
    phone: "",
    streetAddress: "",
    cityCountry: "",
    bankName: "",
    checkName: "",
    ssn: "",
  });

  const [salaryAllowance, setSalaryAllowance] = useState<string[]>([]);
  const [collaborationType, setCollaborationType] = useState<string[]>([]);
  const [compensationType, setCompensationType] = useState<string[]>([]);
  const [contentRights, setContentRights] = useState(false);
  const [confirmAccuracy, setConfirmAccuracy] = useState(false);
  const [signature, setSignature] = useState<string | null>(null);
  const [signatureDate, setSignatureDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [files, setFiles] = useState<{
    idFront: File | null;
    idBack: File | null;
    taxDoc: File | null;
  }>({
    idFront: null,
    idBack: null,
    taxDoc: null,
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const uploadFile = async (
    file: File,
    prefix: string,
  ): Promise<string | null> => {
    const fileExt = file.name.split(".").pop();
    const fileName = `${prefix}-${Date.now()}.${fileExt}`;

    const { error } = await supabase.storage
      .from("application-documents")
      .upload(fileName, file);

    if (error) {
      console.error("File upload error:", error);
      return null;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("application-documents").getPublicUrl(fileName);

    return publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Upload files if they exist
      let idFrontUrl = null;
      let idBackUrl = null;

      if (files.idFront) {
        idFrontUrl = await uploadFile(files.idFront, "id-front");
      }
      if (files.idBack) {
        idBackUrl = await uploadFile(files.idBack, "id-back");
      }

      // Insert application into database
      const { error } = await supabase.from("applications").insert({
        full_name: formData.fullName,
        stage_name: formData.stageName || null,
        instagram: formData.instagram,
        email: formData.email,
        phone: formData.phone,
        street_address: formData.streetAddress,
        city_country: formData.cityCountry,
        bank_name: formData.bankName || null,
        check_name: formData.checkName || null,
        ssn: formData.ssn,
        salary_allowance: salaryAllowance,
        collaboration_type: collaborationType,
        compensation_type: compensationType,
        content_rights_agreed: contentRights,
        signature_data: signature,
        signature_date: signatureDate,
        confirm_accuracy: confirmAccuracy,
        id_front_url: idFrontUrl,
        id_back_url: idBackUrl,
      });

      if (error) throw error;

      // Send data to MockAPI
      const mockApiResponse = await fetch(
        "https://6968df1d69178471522bc84c.mockapi.io/users",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName,
            stageName: formData.stageName || null,
            instagram: formData.instagram,
            email: formData.email,
            phone: formData.phone,
            streetAddress: formData.streetAddress,
            cityCountry: formData.cityCountry,
            bankName: formData.bankName || null,
            checkName: formData.checkName || null,
            ssn: formData.ssn,
            salaryAllowance: salaryAllowance,
            collaborationType: collaborationType,
            compensationType: compensationType,
            contentRightsAgreed: contentRights,
            signatureData: signature,
            signatureDate: signatureDate,
            confirmAccuracy: confirmAccuracy,
            idFrontUrl: idFrontUrl,
            idBackUrl: idBackUrl,
          }),
        },
      );

      if (!mockApiResponse.ok) {
        console.error("MockAPI response error:", mockApiResponse.status);
      }

      setIsSubmitted(true);
      toast.success("Application submitted successfully!");
    } catch (error) {
      console.error("Submission error:", error);
      toast.error("Failed to submit application. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="luxury-section max-w-lg text-center animate-fade-in">
          <Diamond className="w-16 h-16 mx-auto text-primary mb-6" />
          <h2 className="luxury-heading text-primary">Application Submitted</h2>
          <p className="text-muted-foreground leading-relaxed">
            Thank you for applying to partner with Aurelia Jewels. Our team will
            review your submission and contact you shortly.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4 md:py-12">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <header className="text-center mb-10 animate-fade-in">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Diamond className="w-8 h-8 text-primary animate-shimmer" />
            <h1 className="text-3xl md:text-4xl font-serif font-semibold tracking-wide">
              <span className="shimmer-text">AURELIA JEWELS</span>
            </h1>
            <Diamond className="w-8 h-8 text-primary animate-shimmer" />
          </div>
          <p className="text-lg text-muted-foreground font-light tracking-widest uppercase">
            Influencer Partnership Application
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1 - Influencer Information */}
          <section
            className="luxury-section animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            <h2 className="luxury-heading flex items-center gap-3">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-sans font-semibold">
                1
              </span>
              Influencer Information
            </h2>

            <div className="grid gap-5">
              <FormInput
                label="Full Legal Name"
                name="fullName"
                placeholder="Enter your full legal name"
                required
                value={formData.fullName}
                onChange={handleInputChange}
              />

              <FormInput
                label="Stage / Social Media Name"
                name="stageName"
                placeholder="Your public name or brand"
                value={formData.stageName}
                onChange={handleInputChange}
              />

              <FormInput
                label="Instagram Handle"
                name="instagram"
                placeholder="@yourusername"
                required
                value={formData.instagram}
                onChange={handleInputChange}
              />

              <div className="grid md:grid-cols-2 gap-5">
                <FormInput
                  label="Email Address"
                  name="email"
                  type="email"
                  placeholder="your@email.com"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                />

                <FormInput
                  label="Phone Number"
                  name="phone"
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  required
                  value={formData.phone}
                  onChange={handleInputChange}
                />
              </div>

              <FormInput
                label="Street Address"
                name="streetAddress"
                placeholder="123 Main Street, Apt 4B"
                required
                value={formData.streetAddress}
                onChange={handleInputChange}
              />

              <FormInput
                label="City / Country"
                name="cityCountry"
                placeholder="Los Angeles, USA"
                required
                value={formData.cityCountry}
                onChange={handleInputChange}
              />

              <div className="gold-divider" />

              <FormInput
                label="Bank Name"
                name="bankName"
                placeholder="Your bank institution"
                value={formData.bankName}
                onChange={handleInputChange}
              />

              <FormInput
                label="Full Name on Check"
                name="checkName"
                placeholder="Name as it appears on checks"
                value={formData.checkName}
                onChange={handleInputChange}
              />
            </div>
          </section>

          {/* Section 2 - Partnership Preferences */}
          <section
            className="luxury-section animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            <h2 className="luxury-heading flex items-center gap-3">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-sans font-semibold">
                2
              </span>
              Partnership Preferences
            </h2>

            <div className="space-y-6">
              <CheckboxGroup
                label="Salary Allowance"
                name="salaryAllowance"
                options={[
                  { value: "weekly", label: "Weekly" },
                  { value: "monthly", label: "Monthly" },
                  { value: "yearly", label: "Yearly" },
                ]}
                selectedValues={salaryAllowance}
                onChange={setSalaryAllowance}
                singleSelect
              />

              <CheckboxGroup
                label="Collaboration Type"
                name="collaborationType"
                options={[
                  { value: "gifted", label: "Gifted Product / PR Package" },
                  { value: "longterm", label: "Long-Term Partnership" },
                ]}
                selectedValues={collaborationType}
                onChange={setCollaborationType}
              />

              <CheckboxGroup
                label="Compensation Type"
                name="compensationType"
                options={[
                  { value: "monetary", label: "Monetary" },
                  { value: "product", label: "Product" },
                  { value: "commission", label: "Commission" },
                  { value: "mixed", label: "Mixed" },
                ]}
                selectedValues={compensationType}
                onChange={setCompensationType}
              />

              <div className="bg-secondary/50 rounded-xl p-4 border border-primary/20">
                <p className="text-sm text-foreground italic text-center">
                  "Influencers may earn up to{" "}
                  <span className="font-semibold text-primary">
                    $500 weekly
                  </span>{" "}
                  depending on performance and deliverables."
                </p>
              </div>
            </div>
          </section>

          {/* Section 3 - Identity Verification */}
          <section
            className="luxury-section animate-fade-in"
            style={{ animationDelay: "0.3s" }}
          >
            <h2 className="luxury-heading flex items-center gap-3">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-sans font-semibold">
                3
              </span>
              Identity Verification
              <Shield className="w-5 h-5 text-primary ml-auto" />
            </h2>

            <div className="space-y-5">
              <FileUpload
                label="Government-Issued Photo ID – Front Side"
                name="idFront"
                accept=".jpg,.jpeg,.png,.pdf"
                helperText="Accepted formats: JPG, PNG, PDF"
                onFileSelect={(file) =>
                  setFiles((prev) => ({ ...prev, idFront: file }))
                }
              />

              <FileUpload
                label="Government-Issued Photo ID – Back Side"
                name="idBack"
                accept=".jpg,.jpeg,.png,.pdf"
                helperText="Accepted formats: JPG, PNG, PDF"
                onFileSelect={(file) =>
                  setFiles((prev) => ({ ...prev, idBack: file }))
                }
              />

              <FormInput
                label="Social Security Number (SSN)"
                name="ssn"
                placeholder="XXX-XX-XXXX"
                required
                value={formData.ssn}
                onChange={handleInputChange}
              />
            </div>
          </section>

          {/* Section 4 - Content Usage Rights */}
          <section
            className="luxury-section animate-fade-in"
            style={{ animationDelay: "0.4s" }}
          >
            <h2 className="luxury-heading flex items-center gap-3">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-sans font-semibold">
                4
              </span>
              Content Usage Rights
              <FileCheck className="w-5 h-5 text-primary ml-auto" />
            </h2>

            <div className="space-y-4">
              <div className="bg-secondary/30 rounded-xl p-4 h-40 overflow-y-auto border border-border text-sm text-muted-foreground leading-relaxed">
                <p className="mb-3">
                  By agreeing to this partnership, you grant Aurelia Jewels a
                  non-exclusive, royalty-free license to use, reproduce, modify,
                  publish, and distribute any content created under this
                  collaboration across all marketing channels.
                </p>
                <p className="mb-3">
                  This includes but is not limited to: social media platforms
                  (Instagram, TikTok, Facebook, Pinterest, YouTube), email
                  marketing campaigns, website features, print materials, and
                  advertising campaigns.
                </p>
                <p className="mb-3">
                  The license period extends for twelve (12) months from the
                  date of content submission. After this period, Aurelia Jewels
                  will seek renewed consent for continued use.
                </p>
                <p>
                  You retain full ownership of your original content and may
                  continue to use it on your personal channels. Aurelia Jewels
                  agrees to provide proper attribution when reasonably possible.
                </p>
              </div>

              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    checked={contentRights}
                    onChange={(e) => setContentRights(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-5 h-5 rounded-md border-2 border-border bg-card peer-checked:bg-primary peer-checked:border-primary transition-all duration-200 flex items-center justify-center group-hover:border-primary/50">
                    {contentRights && (
                      <svg
                        className="w-3 h-3 text-primary-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-foreground">
                  I grant Aurelia Jewels rights to repost and use content
                  created under this collaboration for 12 months.
                </span>
              </label>
            </div>
          </section>

          {/* Section 5 - Agreement & E-Signature */}
          <section
            className="luxury-section animate-fade-in"
            style={{ animationDelay: "0.5s" }}
          >
            <h2 className="luxury-heading flex items-center gap-3">
              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-sans font-semibold">
                5
              </span>
              Agreement & E-Signature
            </h2>

            <div className="space-y-5">
              <SignaturePad onSignatureChange={setSignature} />

              <FormInput
                label="Date"
                name="signatureDate"
                type="date"
                required
                value={signatureDate}
                onChange={(e) => setSignatureDate(e.target.value)}
              />

              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative mt-0.5">
                  <input
                    type="checkbox"
                    checked={confirmAccuracy}
                    onChange={(e) => setConfirmAccuracy(e.target.checked)}
                    className="sr-only peer"
                    required
                  />
                  <div className="w-5 h-5 rounded-md border-2 border-border bg-card peer-checked:bg-primary peer-checked:border-primary transition-all duration-200 flex items-center justify-center group-hover:border-primary/50">
                    {confirmAccuracy && (
                      <svg
                        className="w-3 h-3 text-primary-foreground"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={3}
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                <span className="text-sm text-foreground">
                  I confirm all information provided is accurate and complete.
                </span>
              </label>
            </div>
          </section>

          {/* Submit Button */}
          <div className="animate-fade-in" style={{ animationDelay: "0.6s" }}>
            <button
              type="submit"
              disabled={!confirmAccuracy || !signature || isSubmitting}
              className="w-full py-4 px-8 bg-primary hover:bg-champagne-dark text-primary-foreground font-semibold tracking-wider uppercase rounded-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed shadow-luxury hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center gap-3"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Submit Application
                </>
              )}
            </button>
          </div>
        </form>

        {/* Footer */}
        <footer
          className="text-center mt-10 pb-8 animate-fade-in"
          style={{ animationDelay: "0.7s" }}
        >
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Diamond className="w-4 h-4 text-primary" />
            <span className="text-sm tracking-wider">AURELIA JEWELS</span>
            <Diamond className="w-4 h-4 text-primary" />
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            © {new Date().getFullYear()} All Rights Reserved
          </p>
        </footer>
      </div>
    </div>
  );
};

export default ApplicationForm;
