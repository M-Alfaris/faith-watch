import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, Eye, Lock, Trash2, Users, Globe } from 'lucide-react';

const PrivacyPolicy = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground">
          Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Our Commitment to Privacy</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              FaithWatch is committed to protecting your privacy and ensuring the security of your personal information. 
              This Privacy Policy explains how we collect, use, and safeguard your data when you use our platform to report 
              Islamophobic content.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Eye className="h-5 w-5" />
              <span>Information We Collect</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Report Data</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>URLs of reported content</li>
                <li>Platform information (Facebook, Twitter, etc.)</li>
                <li>Content type and violation category</li>
                <li>Description of the violation</li>
                <li>Additional context you provide</li>
                <li>Language and country information</li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-2">Technical Data</h3>
              <ul className="list-disc list-inside text-muted-foreground space-y-1">
                <li>IP address (for security purposes)</li>
                <li>Browser information</li>
                <li>Device information</li>
                <li>Usage analytics (anonymized)</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>How We Use Your Information</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Review and investigate reported content</li>
              <li>Coordinate community action against Islamophobic content</li>
              <li>Generate reports and statistics (anonymized)</li>
              <li>Improve our platform and services</li>
              <li>Prevent abuse and ensure platform security</li>
              <li>Comply with legal obligations</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Lock className="h-5 w-5" />
              <span>Data Security</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              We implement industry-standard security measures to protect your data:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Encryption in transit and at rest</li>
              <li>Secure database hosting with Supabase</li>
              <li>Rate limiting to prevent abuse</li>
              <li>Regular security audits</li>
              <li>Access controls and authentication</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Globe className="h-5 w-5" />
              <span>Data Sharing</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              We do not sell or share your personal information with third parties, except:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>When required by law or legal process</li>
              <li>To protect our rights and prevent harm</li>
              <li>With trusted partners who help us operate our platform</li>
              <li>In anonymized form for research and advocacy purposes</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Trash2 className="h-5 w-5" />
              <span>Data Retention</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Report data: Retained for 2 years for review and action</li>
              <li>Technical data: Retained for 1 year for security purposes</li>
              <li>Analytics data: Retained indefinitely in anonymized form</li>
              <li>You may request deletion of your data at any time</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Your Rights</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Under GDPR and other privacy laws, you have the right to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Access your personal data</li>
              <li>Correct inaccurate data</li>
              <li>Delete your data</li>
              <li>Restrict processing</li>
              <li>Data portability</li>
              <li>Object to processing</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Us</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              If you have questions about this Privacy Policy or want to exercise your rights, 
              please contact us at privacy@faithwatch.org
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
