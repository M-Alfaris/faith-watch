import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Shield, Mail, UserPlus } from 'lucide-react';

export default function Signup() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Shield className="mx-auto h-12 w-12 text-primary" />
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Invitation Only
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Admin access is by invitation only
          </p>
        </div>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <UserPlus className="h-5 w-5 mr-2" />
              Request Admin Access
            </CardTitle>
            <CardDescription>
              Admin accounts are created by invitation only. Contact an existing administrator to request access.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <Mail className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <h3 className="font-semibold text-gray-900">Contact Administrator</h3>
                <p className="text-sm text-gray-600">
                  To request admin access, please contact an existing administrator or send an email to:
                </p>
                <p className="text-sm font-mono text-blue-600 mt-2">
                  admin@faithwatch.org
                </p>
              </div>
              
              <div className="space-y-2">
                <Button asChild className="w-full">
                  <Link to="/login">Already have an account? Sign In</Link>
                </Button>
                
                <Button variant="outline" asChild className="w-full">
                  <Link to="/">Back to Home</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <div className="text-center">
          <Link
            to="/"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ← Back to FaithWatch
          </Link>
        </div>
      </div>
    </div>
  );
}
