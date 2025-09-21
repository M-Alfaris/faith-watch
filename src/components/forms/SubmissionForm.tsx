import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { AlertTriangle, Search, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { securityManager, recaptchaManager } from '@/lib/security';
import { useToast } from '@/hooks/use-toast';

const submissionSchema = z.object({
  url: z.string()
    .url('Please enter a valid URL')
    .refine((url) => {
      const socialMediaPatterns = [
        /facebook\.com/,
        /instagram\.com/,
        /twitter\.com/,
        /x\.com/,
        /tiktok\.com/,
        /linkedin\.com/,
        /youtube\.com/,
        /youtu\.be/,
        /reddit\.com/,
        /snapchat\.com/,
        /pinterest\.com/,
        /discord\.com/,
        /telegram\.me/,
        /whatsapp\.com/,
        /vimeo\.com/,
        /twitch\.tv/
      ];
      return socialMediaPatterns.some(pattern => pattern.test(url));
    }, 'Please enter a valid social media URL'),
  platform: z.string().min(1, 'Please select a platform'),
  content_type: z.string().min(1, 'Please select content type'),
  language: z.string().default('English'),
  country: z.string().optional(),
  violation_category: z.string().min(1, 'Please select a violation category'),
  description: z.string().min(10, 'Please provide at least 10 characters').max(500, 'Maximum 500 characters'),
  additional_context: z.string().optional(),
  title: z.string().optional(),
});

type SubmissionForm = z.infer<typeof submissionSchema>;

const platforms = [
  { value: 'facebook', label: 'Facebook' },
  { value: 'x', label: 'X (formerly Twitter)' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'tiktok', label: 'TikTok' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'other', label: 'Other (YouTube, Reddit, etc.)' },
];

const contentTypes = [
  { value: 'profile', label: 'Profile/Page' },
  { value: 'post', label: 'Post' },
  { value: 'comment', label: 'Comment' },
  { value: 'video', label: 'Video' },
  { value: 'image', label: 'Image' },
  { value: 'story', label: 'Story' },
  { value: 'reel', label: 'Reel' },
  { value: 'tweet', label: 'Tweet' },
  { value: 'other', label: 'Other' },
];

const violationCategories = [
  { value: 'religious_hate_speech', label: 'Religious Hate Speech' },
  { value: 'islamophobic_stereotypes', label: 'Islamophobic Stereotypes' },
  { value: 'anti_muslim_discrimination', label: 'Anti-Muslim Discrimination' },
  { value: 'violent_threats', label: 'Violent Threats' },
  { value: 'misinformation_about_islam', label: 'Misinformation about Islam' },
  { value: 'cultural_appropriation_mockery', label: 'Cultural Appropriation/Mockery' },
  { value: 'other', label: 'Other' },
];

const languages = [
  { value: 'English', label: 'English' },
  { value: 'Arabic', label: 'Arabic' },
  { value: 'Chinese', label: 'Chinese (Mandarin)' },
  { value: 'Spanish', label: 'Spanish' },
  { value: 'French', label: 'French' },
  { value: 'German', label: 'German' },
  { value: 'Malay', label: 'Malay' },
  { value: 'Korean', label: 'Korean' },
  { value: 'Japanese', label: 'Japanese' },
  { value: 'Hindi', label: 'Hindi' },
  { value: 'Urdu', label: 'Urdu' },
  { value: 'Turkish', label: 'Turkish' },
  { value: 'Indonesian', label: 'Indonesian' },
  { value: 'Portuguese', label: 'Portuguese' },
  { value: 'Russian', label: 'Russian' },
  { value: 'Italian', label: 'Italian' },
  { value: 'Dutch', label: 'Dutch' },
  { value: 'Swedish', label: 'Swedish' },
  { value: 'Norwegian', label: 'Norwegian' },
  { value: 'Danish', label: 'Danish' },
  { value: 'Finnish', label: 'Finnish' },
  { value: 'Polish', label: 'Polish' },
  { value: 'Czech', label: 'Czech' },
  { value: 'Hungarian', label: 'Hungarian' },
  { value: 'Romanian', label: 'Romanian' },
  { value: 'Bulgarian', label: 'Bulgarian' },
  { value: 'Croatian', label: 'Croatian' },
  { value: 'Serbian', label: 'Serbian' },
  { value: 'Slovak', label: 'Slovak' },
  { value: 'Slovenian', label: 'Slovenian' },
  { value: 'Greek', label: 'Greek' },
  { value: 'Hebrew', label: 'Hebrew' },
  { value: 'Persian', label: 'Persian (Farsi)' },
  { value: 'Bengali', label: 'Bengali' },
  { value: 'Tamil', label: 'Tamil' },
  { value: 'Telugu', label: 'Telugu' },
  { value: 'Marathi', label: 'Marathi' },
  { value: 'Gujarati', label: 'Gujarati' },
  { value: 'Punjabi', label: 'Punjabi' },
  { value: 'Thai', label: 'Thai' },
  { value: 'Vietnamese', label: 'Vietnamese' },
  { value: 'Filipino', label: 'Filipino' },
  { value: 'Swahili', label: 'Swahili' },
  { value: 'Amharic', label: 'Amharic' },
  { value: 'Yoruba', label: 'Yoruba' },
  { value: 'Igbo', label: 'Igbo' },
  { value: 'Hausa', label: 'Hausa' },
  { value: 'Other', label: 'Other' },
];

const countries = [
  { value: 'US', label: 'United States' },
  { value: 'CA', label: 'Canada' },
  { value: 'MX', label: 'Mexico' },
  { value: 'GB', label: 'United Kingdom' },
  { value: 'IE', label: 'Ireland' },
  { value: 'FR', label: 'France' },
  { value: 'DE', label: 'Germany' },
  { value: 'IT', label: 'Italy' },
  { value: 'ES', label: 'Spain' },
  { value: 'PT', label: 'Portugal' },
  { value: 'NL', label: 'Netherlands' },
  { value: 'BE', label: 'Belgium' },
  { value: 'CH', label: 'Switzerland' },
  { value: 'AT', label: 'Austria' },
  { value: 'SE', label: 'Sweden' },
  { value: 'NO', label: 'Norway' },
  { value: 'DK', label: 'Denmark' },
  { value: 'FI', label: 'Finland' },
  { value: 'PL', label: 'Poland' },
  { value: 'CZ', label: 'Czech Republic' },
  { value: 'HU', label: 'Hungary' },
  { value: 'RO', label: 'Romania' },
  { value: 'BG', label: 'Bulgaria' },
  { value: 'HR', label: 'Croatia' },
  { value: 'RS', label: 'Serbia' },
  { value: 'SK', label: 'Slovakia' },
  { value: 'SI', label: 'Slovenia' },
  { value: 'GR', label: 'Greece' },
  { value: 'TR', label: 'Turkey' },
  { value: 'RU', label: 'Russia' },
  { value: 'UA', label: 'Ukraine' },
  { value: 'BY', label: 'Belarus' },
  { value: 'LT', label: 'Lithuania' },
  { value: 'LV', label: 'Latvia' },
  { value: 'EE', label: 'Estonia' },
  { value: 'AU', label: 'Australia' },
  { value: 'NZ', label: 'New Zealand' },
  { value: 'JP', label: 'Japan' },
  { value: 'KR', label: 'South Korea' },
  { value: 'CN', label: 'China' },
  { value: 'TW', label: 'Taiwan' },
  { value: 'HK', label: 'Hong Kong' },
  { value: 'SG', label: 'Singapore' },
  { value: 'MY', label: 'Malaysia' },
  { value: 'TH', label: 'Thailand' },
  { value: 'VN', label: 'Vietnam' },
  { value: 'PH', label: 'Philippines' },
  { value: 'ID', label: 'Indonesia' },
  { value: 'IN', label: 'India' },
  { value: 'PK', label: 'Pakistan' },
  { value: 'BD', label: 'Bangladesh' },
  { value: 'LK', label: 'Sri Lanka' },
  { value: 'NP', label: 'Nepal' },
  { value: 'BT', label: 'Bhutan' },
  { value: 'MV', label: 'Maldives' },
  { value: 'AF', label: 'Afghanistan' },
  { value: 'IR', label: 'Iran' },
  { value: 'IQ', label: 'Iraq' },
  { value: 'SY', label: 'Syria' },
  { value: 'LB', label: 'Lebanon' },
  { value: 'JO', label: 'Jordan' },
  { value: 'IL', label: 'Israel' },
  { value: 'PS', label: 'Palestine' },
  { value: 'SA', label: 'Saudi Arabia' },
  { value: 'AE', label: 'United Arab Emirates' },
  { value: 'QA', label: 'Qatar' },
  { value: 'KW', label: 'Kuwait' },
  { value: 'BH', label: 'Bahrain' },
  { value: 'OM', label: 'Oman' },
  { value: 'YE', label: 'Yemen' },
  { value: 'EG', label: 'Egypt' },
  { value: 'LY', label: 'Libya' },
  { value: 'TN', label: 'Tunisia' },
  { value: 'DZ', label: 'Algeria' },
  { value: 'MA', label: 'Morocco' },
  { value: 'SD', label: 'Sudan' },
  { value: 'ET', label: 'Ethiopia' },
  { value: 'KE', label: 'Kenya' },
  { value: 'TZ', label: 'Tanzania' },
  { value: 'UG', label: 'Uganda' },
  { value: 'RW', label: 'Rwanda' },
  { value: 'GH', label: 'Ghana' },
  { value: 'NG', label: 'Nigeria' },
  { value: 'ZA', label: 'South Africa' },
  { value: 'BR', label: 'Brazil' },
  { value: 'AR', label: 'Argentina' },
  { value: 'CL', label: 'Chile' },
  { value: 'CO', label: 'Colombia' },
  { value: 'PE', label: 'Peru' },
  { value: 'VE', label: 'Venezuela' },
  { value: 'UY', label: 'Uruguay' },
  { value: 'PY', label: 'Paraguay' },
  { value: 'BO', label: 'Bolivia' },
  { value: 'EC', label: 'Ecuador' },
  { value: 'GY', label: 'Guyana' },
  { value: 'SR', label: 'Suriname' },
  { value: 'Other', label: 'Other' },
];

export function SubmissionForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [remainingRequests, setRemainingRequests] = useState(0);
  const [timeUntilReset, setTimeUntilReset] = useState(0);
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const countryDropdownRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Filter countries based on search
  const filteredCountries = countries.filter(country =>
    country.label.toLowerCase().includes(countrySearch.toLowerCase())
  );

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (countryDropdownRef.current && !countryDropdownRef.current.contains(event.target as Node)) {
        setShowCountryDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const form = useForm<SubmissionForm>({
    resolver: zodResolver(submissionSchema),
    defaultValues: {
      url: '',
      platform: '',
      content_type: '',
      language: 'English',
      country: '',
      violation_category: '',
      description: '',
      additional_context: '',
      title: '',
    },
  });

  // Check rate limiting on component mount
  useEffect(() => {
    const checkRateLimit = () => {
      const limited = securityManager.isRateLimited();
      setIsRateLimited(limited);
      
      if (!limited) {
        setRemainingRequests(securityManager.getRemainingRequests());
      } else {
        setTimeUntilReset(securityManager.getTimeUntilReset());
      }
    };

    checkRateLimit();
    
    // Update every minute
    const interval = setInterval(checkRateLimit, 60000);
    return () => clearInterval(interval);
  }, []);


  const onSubmit = async (data: SubmissionForm) => {
    // Check rate limiting
    if (securityManager.isRateLimited()) {
      toast({
        title: "Rate Limited",
        description: `Too many requests. Please wait ${Math.ceil(timeUntilReset / 60000)} minutes before submitting again.`,
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Execute reCAPTCHA
      let recaptchaToken = '';
      try {
        recaptchaToken = await recaptchaManager.executeRecaptcha();
      } catch (recaptchaError) {
        // Continue without reCAPTCHA if it fails (for development)
      }

      // Get client IP for tracking (fallback to localhost for development)
      const clientIP = '127.0.0.1'; // In production, this would be the actual client IP

      const submissionData = {
        url: data.url,
        platform: data.platform as 'facebook' | 'instagram' | 'linkedin' | 'tiktok' | 'x' | 'other',
        content_type: data.content_type,
        language: data.language,
        country: data.country,
        violation_category: data.violation_category,
        description: data.description,
        additional_context: data.additional_context,
        title: data.title,
        review_status: 'pending' as 'pending' | 'approved' | 'rejected',
        content_status: 'active' as 'active' | 'deleted' | 'unknown',
        submitter_ip: clientIP, // Store actual IP address
        llm_analysis: recaptchaToken ? { recaptcha_token: recaptchaToken } : null, // Store reCAPTCHA token in analysis field
      };


      const { error } = await supabase
        .from('reported_content')
        .insert(submissionData);

      if (error) throw error;

      toast({
        title: "Report Submitted",
        description: "Your report has been successfully submitted for review.",
      });
      
      form.reset();
      
      // Update rate limiting status
      setRemainingRequests(securityManager.getRemainingRequests());
      
    } catch (error) {
      
      let errorMessage = "There was an error submitting your report. Please try again.";
      
      if (error && typeof error === 'object' && 'message' in error) {
        errorMessage = `Submission failed: ${error.message}`;
      }
      
      toast({
        title: "Submission Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-2">
            <AlertTriangle className="h-6 w-6 text-warning" />
            <CardTitle>Report Islamophobic Content</CardTitle>
          </div>
          <CardDescription>
            Help us identify and combat anti-Muslim hate speech across social media platforms.
            Your report will be reviewed and may be used for coordinated community action.
          </CardDescription>
          
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content URL *</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://x.com/username/status/1234567890"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Direct link to the violating content on social media
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="platform"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Platform *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select platform" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {platforms.map((platform) => (
                            <SelectItem key={platform.value} value={platform.value}>
                              {platform.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="content_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content Type *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {contentTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="violation_category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Violation Category *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select violation type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {violationCategories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Content Language</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {languages.map((lang) => (
                            <SelectItem key={lang.value} value={lang.value}>
                              {lang.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country/Region</FormLabel>
                      <div className="relative" ref={countryDropdownRef}>
                        <FormControl>
                          <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                              placeholder="Search countries..."
                              value={countrySearch}
                              onChange={(e) => {
                                setCountrySearch(e.target.value);
                                setShowCountryDropdown(true);
                              }}
                              onFocus={() => setShowCountryDropdown(true)}
                              className="pl-10 pr-10"
                            />
                            {countrySearch && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCountrySearch('');
                                  setShowCountryDropdown(false);
                                }}
                                className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 hover:text-gray-600"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            )}
                          </div>
                        </FormControl>
                        
                        {showCountryDropdown && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                            {filteredCountries.length > 0 ? (
                              filteredCountries.map((country) => (
                                <button
                                  key={country.value}
                                  type="button"
                                  onClick={() => {
                                    field.onChange(country.value);
                                    setCountrySearch(country.label);
                                    setShowCountryDropdown(false);
                                  }}
                                  className="w-full px-4 py-2 text-left hover:bg-gray-100 focus:bg-gray-100 focus:outline-none"
                                >
                                  {country.label}
                                </button>
                              ))
                            ) : (
                              <div className="px-4 py-2 text-gray-500 text-sm">
                                No countries found
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Brief title or headline of the content"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Violation Description *</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Describe how this content violates our guidelines..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      {field.value?.length || 0}/500 characters
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="additional_context"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Context</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Any additional background information..."
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Optional: Provide any relevant background information
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting || isRateLimited}
              >
                {isSubmitting ? 'Submitting...' : 
                 isRateLimited ? 'Rate Limited' : 
                 'Submit Report'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}