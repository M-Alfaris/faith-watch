import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, AlertTriangle, Shield, Users, Scale, Ban } from 'lucide-react';

const TermsOfService = () => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Terms of Service</h1>
        <p className="text-muted-foreground">
          Last updated: {new Date().toLocaleDateString()}
        </p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <FileText className="h-5 w-5" />
              <span>Acceptance of Terms</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              By using FaithWatch, you agree to be bound by these Terms of Service. If you do not agree 
              to these terms, please do not use our platform. We reserve the right to modify these 
              terms at any time, and your continued use constitutes acceptance of any changes.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Purpose of FaithWatch</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              FaithWatch is a platform dedicated to combating Islamophobia and anti-Muslim hate speech 
              across social media platforms. Our mission is to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Provide a safe space for reporting Islamophobic content</li>
              <li>Coordinate community action against hate speech</li>
              <li>Raise awareness about anti-Muslim discrimination</li>
              <li>Support victims of Islamophobia</li>
              <li>Promote interfaith understanding and tolerance</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Users className="h-5 w-5" />
              <span>User Responsibilities</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              When using FaithWatch, you agree to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Report only genuine instances of Islamophobic content</li>
              <li>Provide accurate and truthful information</li>
              <li>Respect the privacy and dignity of all individuals</li>
              <li>Not use the platform for harassment or abuse</li>
              <li>Comply with all applicable laws and regulations</li>
              <li>Not submit false or misleading reports</li>
              <li>Respect intellectual property rights</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Content Moderation</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              We are committed to maintaining a respectful and safe environment. We reserve the right to:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Review all submitted reports</li>
              <li>Remove inappropriate or false reports</li>
              <li>Block users who violate these terms</li>
              <li>Take legal action against malicious users</li>
              <li>Coordinate with law enforcement when necessary</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Ban className="h-5 w-5" />
              <span>Prohibited Activities</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              The following activities are strictly prohibited:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Submitting false or misleading reports</li>
              <li>Harassing or threatening other users</li>
              <li>Attempting to hack or compromise our systems</li>
              <li>Using automated tools to submit reports</li>
              <li>Violating any applicable laws or regulations</li>
              <li>Sharing personal information of others without consent</li>
              <li>Promoting violence or illegal activities</li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Scale className="h-5 w-5" />
              <span>Legal Disclaimer</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              FaithWatch is provided "as is" without warranties of any kind. We disclaim all liability for:
            </p>
            <ul className="list-disc list-inside text-muted-foreground space-y-2">
              <li>Accuracy of reported content</li>
              <li>Actions taken based on reports</li>
              <li>Third-party content or links</li>
              <li>Technical issues or downtime</li>
              <li>Data loss or security breaches</li>
            </ul>
            <p className="text-muted-foreground mt-4">
              Users are responsible for their own actions and decisions based on information 
              provided through our platform.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Intellectual Property</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              FaithWatch and its content are protected by intellectual property laws. Users retain 
              ownership of their submitted reports but grant us a license to use, display, and 
              distribute such content for the purposes of our platform.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Termination</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              We reserve the right to terminate or suspend access to our platform for users who 
              violate these terms. Users may also terminate their use of the platform at any time.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              For questions about these Terms of Service, please contact us at legal@faithwatch.org
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TermsOfService;
