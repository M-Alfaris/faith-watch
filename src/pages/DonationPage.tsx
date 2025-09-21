// Donation Page for Faith Watch
// Supports Stripe payment processing with multiple donation amounts

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Heart, CreditCard, Shield, Users, Globe, Zap, Loader2 } from 'lucide-react';
import { processDonation, validateDonationAmount, formatCurrency, getDonationImpact } from '@/utils/stripe';

interface DonationAmount {
  value: number;
  label: string;
  popular?: boolean;
}

const donationAmounts: DonationAmount[] = [
  { value: 5, label: '$5' },
  { value: 10, label: '$10' },
  { value: 25, label: '$25', popular: true },
  { value: 50, label: '$50' },
  { value: 0, label: 'Custom' }
];

const impactStats = [
  {
    icon: <Users className="h-6 w-6 text-blue-500" />,
    title: "Community Support",
    description: "Help us maintain and scale our platform to serve more users"
  },
  {
    icon: <Globe className="h-6 w-6 text-green-500" />,
    title: "Global Reach",
    description: "Expand our operations to support communities worldwide"
  },
  {
    icon: <Shield className="h-6 w-6 text-purple-500" />,
    title: "Enhanced Security",
    description: "Invest in advanced security measures and monitoring systems"
  },
  {
    icon: <Zap className="h-6 w-6 text-yellow-500" />,
    title: "Innovation",
    description: "Develop new features and improve user experience"
  }
];

export function DonationPage() {
  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isCustom, setIsCustom] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [donorName, setDonorName] = useState<string>('');
  const [donorEmail, setDonorEmail] = useState<string>('');

  const handleAmountSelect = (amount: DonationAmount) => {
    if (amount.value === 0) {
      setIsCustom(true);
      setCustomAmount('');
    } else {
      setIsCustom(false);
      setSelectedAmount(amount.value);
    }
  };

  const handleCustomAmountChange = (value: string) => {
    setCustomAmount(value);
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue > 0) {
      setSelectedAmount(numValue);
    }
  };

  const getFinalAmount = () => {
    return isCustom ? parseFloat(customAmount) || 0 : selectedAmount;
  };

  const handleDonate = async () => {
    const amount = getFinalAmount();
    
    // Validate donation amount
    const validation = validateDonationAmount(amount);
    if (!validation.valid) {
      alert(validation.message);
      return;
    }

    if (!donorEmail) {
      alert('Please enter your email address');
      return;
    }

    setIsProcessing(true);

    try {
      await processDonation(
        amount,
        donorName || 'Anonymous',
        donorEmail,
        {
          source: 'faith-watch-donation-page',
          timestamp: new Date().toISOString()
        }
      );
    } catch (error) {
      console.error('Donation error:', error);
      alert(error.message || 'Something went wrong. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Heart className="h-12 w-12 text-red-500 mr-3" />
            <h1 className="text-4xl font-bold text-gray-900">Support Faith Watch</h1>
          </div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Help us maintain and scale our platform to better serve the community. 
            Your donation directly supports our operations and enables us to expand our impact.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Donation Form */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Make a Donation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Donation Amounts */}
                <div>
                  <Label className="text-base font-medium">Select Amount</Label>
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {donationAmounts.map((amount) => (
                      <Button
                        key={amount.value}
                        variant={isCustom && amount.value === 0 ? "default" : 
                               (!isCustom && selectedAmount === amount.value) ? "default" : "outline"}
                        className={`relative h-12 ${amount.popular ? 'ring-2 ring-blue-500' : ''}`}
                        onClick={() => handleAmountSelect(amount)}
                      >
                        {amount.popular && (
                          <Badge className="absolute -top-2 -right-2 bg-blue-500 text-xs">
                            Popular
                          </Badge>
                        )}
                        {amount.label}
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Custom Amount Input */}
                {isCustom && (
                  <div>
                    <Label htmlFor="customAmount">Custom Amount (USD)</Label>
                    <Input
                      id="customAmount"
                      type="number"
                      placeholder="Enter amount"
                      value={customAmount}
                      onChange={(e) => handleCustomAmountChange(e.target.value)}
                      min="1"
                      step="0.01"
                      className="mt-2"
                    />
                  </div>
                )}

                {/* Donor Information */}
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="donorName">Name (Optional)</Label>
                    <Input
                      id="donorName"
                      type="text"
                      placeholder="Your name"
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      className="mt-2"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="donorEmail">Email Address *</Label>
                    <Input
                      id="donorEmail"
                      type="email"
                      placeholder="your@email.com"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      required
                      className="mt-2"
                    />
                  </div>
                </div>

                {/* Donation Summary */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">Donation Amount:</span>
                    <span className="text-2xl font-bold text-green-600">
                      {formatCurrency(getFinalAmount())}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500 mt-2">
                    Secure payment processed by Stripe
                  </p>
                  <p className="text-sm text-blue-600 mt-1 font-medium">
                    {getDonationImpact(getFinalAmount())}
                  </p>
                </div>

                {/* Donate Button */}
                <Button
                  onClick={handleDonate}
                  disabled={isProcessing || getFinalAmount() < 1}
                  className="w-full h-12 text-lg"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Heart className="h-5 w-5 mr-2" />
                      Donate {formatCurrency(getFinalAmount())}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Security Notice */}
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-start">
                  <Shield className="h-5 w-5 text-green-600 mt-0.5 mr-3" />
                  <div>
                    <h3 className="font-medium text-green-900">Secure & Safe</h3>
                    <p className="text-sm text-green-700 mt-1">
                      Your payment information is encrypted and processed securely by Stripe. 
                      We never store your payment details.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Impact Information */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>How Your Donation Helps</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {impactStats.map((stat, index) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        {stat.icon}
                      </div>
                      <div>
                        <h3 className="font-medium text-gray-900">{stat.title}</h3>
                        <p className="text-sm text-gray-600 mt-1">{stat.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Our Mission</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-gray-600">
                  Faith Watch is dedicated to creating a safer online environment by monitoring 
                  and reporting harmful content that targets religious communities. Your support 
                  enables us to:
                </p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    Maintain and improve our content monitoring systems
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    Scale our operations to serve more users globally
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    Develop new features and enhance user experience
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    Support community initiatives and educational programs
                  </li>
                  <li className="flex items-start">
                    <span className="text-blue-500 mr-2">•</span>
                    Invest in advanced security and monitoring technologies
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
              <CardContent className="p-6">
                <h3 className="text-xl font-bold mb-2">Thank You for Your Support!</h3>
                <p className="text-blue-100">
                  Every donation, no matter the size, makes a real difference in our ability 
                  to protect and serve the community. Together, we can create a safer digital 
                  space for everyone.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
