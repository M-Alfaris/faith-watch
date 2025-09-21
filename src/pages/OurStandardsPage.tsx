// Our Standards Page for Faith Watch
// Combined policy and guidelines for combating anti-Muslim hate

import React from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { 
  Shield, 
  AlertTriangle, 
  Users, 
  Globe, 
  Heart, 
  BookOpen, 
  Scale, 
  Eye, 
  FileText, 
  Camera, 
  Link, 
  MessageSquare, 
  User, 
  Video, 
  Image, 
  FileImage, 
  CheckCircle, 
  XCircle, 
  Clock,
  Target,
  Zap,
  Lock
} from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';

export function OurStandardsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-100 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-6">
            <Shield className="h-16 w-16 text-blue-600 mr-4" />
            <div>
              <h1 className="text-5xl font-extrabold text-gray-900 mb-2">Our Standards</h1>
              <p className="text-xl text-gray-600">Policy & Guidelines for Combating Anti-Muslim Hate</p>
            </div>
          </div>
          <div className="max-w-4xl mx-auto">
            <p className="text-lg text-gray-700 leading-relaxed">
              Faith Watch is dedicated to creating a safer digital environment by monitoring, reporting, and combating 
              content that promotes hatred, discrimination, or violence against Muslims and Islam. Our comprehensive 
              standards outline what we monitor, how we operate, and how you can help.
            </p>
          </div>
        </div>

        {/* Mission Statement */}
        <Card className="mb-8 border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg">
          <CardContent className="p-8">
            <div className="flex items-start space-x-6">
              <Heart className="h-12 w-12 text-red-500 mt-2" />
              <div>
                <h2 className="text-3xl font-bold text-blue-900 mb-4">Our Mission</h2>
                <p className="text-lg text-blue-800 leading-relaxed mb-4">
                  We believe in the fundamental right of all people to practice their faith without fear of persecution or attack. 
                  Our mission is to identify, document, and combat online content that promotes Islamophobia, anti-Muslim bias, 
                  and religious discrimination.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Badge variant="outline" className="bg-white border-blue-300 text-blue-700">Zero Tolerance for Hate</Badge>
                  <Badge variant="outline" className="bg-white border-blue-300 text-blue-700">Fair & Unbiased Review</Badge>
                  <Badge variant="outline" className="bg-white border-blue-300 text-blue-700">Community Protection</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* What We Monitor */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center">
              <Eye className="h-8 w-8 mr-3 text-blue-600" />
              What We Monitor & Report
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              We systematically monitor and report content that violates our standards across all major platforms
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Content Types */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <MessageSquare className="h-6 w-6 mr-3 text-green-600" />
                  Content Types We Monitor
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg text-gray-900">Profile/Account Reports:</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <User className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">User Profiles</p>
                          <p className="text-sm text-gray-600">Accounts promoting anti-Muslim hate</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Users className="h-5 w-5 text-blue-500" />
                        <div>
                          <p className="font-medium">Group Pages</p>
                          <p className="text-sm text-gray-600">Communities spreading Islamophobia</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <h3 className="font-semibold text-lg text-gray-900">Content Reports:</h3>
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <MessageSquare className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Posts</p>
                          <p className="text-sm text-gray-600">Text posts with anti-Muslim content</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Image className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Images</p>
                          <p className="text-sm text-gray-600">Photos, memes, or graphics with hate content</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <Video className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Videos</p>
                          <p className="text-sm text-gray-600">Video content promoting Islamophobia</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                        <FileImage className="h-5 w-5 text-green-500" />
                        <div>
                          <p className="font-medium">Stories/Reels</p>
                          <p className="text-sm text-gray-600">Temporary content with hate speech</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Platforms */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Globe className="h-6 w-6 mr-3 text-purple-600" />
                  Platforms We Cover
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Badge variant="outline" className="bg-white">Facebook</Badge>
                    <span className="text-sm">Posts, comments, profiles</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Badge variant="outline" className="bg-white">Instagram</Badge>
                    <span className="text-sm">Posts, stories, reels, profiles</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Badge variant="outline" className="bg-white">X (Twitter)</Badge>
                    <span className="text-sm">Tweets, replies, profiles</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Badge variant="outline" className="bg-white">TikTok</Badge>
                    <span className="text-sm">Videos, comments, profiles</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Badge variant="outline" className="bg-white">LinkedIn</Badge>
                    <span className="text-sm">Posts, comments, profiles</span>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Badge variant="outline" className="bg-white">Other</Badge>
                    <span className="text-sm">Any platform with hate content</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Violation Categories */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center">
              <AlertTriangle className="h-8 w-8 mr-3 text-red-600" />
              Violation Categories
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              We target specific types of anti-Muslim hate content across all platforms
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-red-200 bg-red-50 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-red-800 flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  Religious Hate Speech
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-red-700">
                  <li>• Calling Islam a "terrorist religion"</li>
                  <li>• Claiming Muslims are inherently violent</li>
                  <li>• Spreading false teachings about Islam</li>
                  <li>• Inciting hatred against Islamic practices</li>
                  <li>• Promoting religious discrimination</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-orange-200 bg-orange-50 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-orange-800 flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Islamophobic Stereotypes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-orange-700">
                  <li>• Associating all Muslims with terrorism</li>
                  <li>• Claiming Muslims can't integrate</li>
                  <li>• Spreading myths about Sharia law</li>
                  <li>• Promoting "Muslim invasion" narratives</li>
                  <li>• False claims about Muslim demographics</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-yellow-200 bg-yellow-50 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-yellow-800 flex items-center">
                  <Scale className="h-5 w-5 mr-2" />
                  Anti-Muslim Discrimination
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-yellow-700">
                  <li>• Calling for Muslim bans</li>
                  <li>• Promoting workplace discrimination</li>
                  <li>• Supporting anti-Muslim policies</li>
                  <li>• Encouraging social exclusion</li>
                  <li>• Spreading conspiracy theories</li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-red-200 bg-red-50 shadow-lg">
              <CardHeader>
                <CardTitle className="text-lg text-red-800 flex items-center">
                  <Zap className="h-5 w-5 mr-2" />
                  Violent Threats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-red-700">
                  <li>• Direct threats against Muslims</li>
                  <li>• Inciting violence against mosques</li>
                  <li>• Promoting hate crimes</li>
                  <li>• Encouraging harassment</li>
                  <li>• Supporting extremist ideologies</li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* How to Report */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center">
              <FileText className="h-8 w-8 mr-3 text-green-600" />
              How to Report Hate Content
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Follow these steps to effectively report anti-Muslim hate content
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* What to Include */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Camera className="h-6 w-6 mr-3 text-blue-600" />
                  What to Include in Your Report
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-green-800">Essential Information:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Screenshot or Link</p>
                        <p className="text-sm text-gray-600">Clear evidence of the content</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Platform & Username</p>
                        <p className="text-sm text-gray-600">Where the content was found</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Content Type</p>
                        <p className="text-sm text-gray-600">Post, story, profile, etc.</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Violation Category</p>
                        <p className="text-sm text-gray-600">Type of hate content</p>
                      </div>
                    </li>
                  </ul>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-blue-800">Additional Context:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Description</p>
                        <p className="text-sm text-gray-600">Explain why this is anti-Muslim hate</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Impact</p>
                        <p className="text-sm text-gray-600">How this content affects the community</p>
                      </div>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <p className="font-medium">Additional Evidence</p>
                        <p className="text-sm text-gray-600">Related posts or context</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Best Practices */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <CheckCircle className="h-6 w-6 mr-3 text-green-600" />
                  Best Practices for Reporting
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-green-800">Do:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm">Take clear, complete screenshots</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm">Include the full context</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm">Report promptly after discovery</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm">Provide detailed descriptions</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <span className="text-sm">Stay objective and factual</span>
                    </li>
                  </ul>
                </div>
                
                <Separator />
                
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg text-red-800">Don't:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start space-x-3">
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      <span className="text-sm">Engage with the hate content</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      <span className="text-sm">Share or amplify the content</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      <span className="text-sm">Report content you disagree with</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      <span className="text-sm">Submit incomplete reports</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <XCircle className="h-5 w-5 text-red-500 mt-0.5" />
                      <span className="text-sm">Make false or exaggerated claims</span>
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Our Process */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center">
              <Scale className="h-8 w-8 mr-3 text-purple-600" />
              Our Review Process
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Transparent, fair, and efficient process for handling reports
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-blue-600">1</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Submission</h3>
                <p className="text-sm text-gray-600">
                  Your report is received and logged in our system with a unique tracking number.
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="bg-yellow-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-yellow-600">2</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Review</h3>
                <p className="text-sm text-gray-600">
                  Our team reviews the content and determines if it violates our policies (1-3 days).
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="bg-orange-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-orange-600">3</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Action</h3>
                <p className="text-sm text-gray-600">
                  If confirmed, we report to the platform and take appropriate action.
                </p>
              </CardContent>
            </Card>
            
            <Card className="text-center shadow-lg">
              <CardContent className="p-6">
                <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-green-600">4</span>
                </div>
                <h3 className="font-semibold text-lg mb-2">Follow-up</h3>
                <p className="text-sm text-gray-600">
                  We monitor the case and follow up to ensure the content is removed.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Legal Framework */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 flex items-center justify-center">
              <BookOpen className="h-8 w-8 mr-3 text-indigo-600" />
              Legal Framework & Standards
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Our standards are based on international law and platform policies
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Globe className="h-6 w-6 mr-3 text-blue-600" />
                  International Standards
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Universal Declaration of Human Rights</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>International Covenant on Civil and Political Rights</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>UN Resolution on Combating Islamophobia</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>European Convention on Human Rights</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>International Religious Freedom Act</span>
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center text-xl">
                  <Shield className="h-6 w-6 mr-3 text-purple-600" />
                  Platform Policies
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Facebook Community Standards</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>Instagram Community Guidelines</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>X (Twitter) Rules and Policies</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>TikTok Community Guidelines</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span>LinkedIn Professional Community Policies</span>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Privacy & Safety */}
        <section className="mb-12">
          <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center text-2xl text-blue-800">
                <Lock className="h-8 w-8 mr-3" />
                Privacy & Safety
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-xl mb-4 text-blue-800">Your Privacy:</h3>
                  <ul className="space-y-3 text-blue-700">
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>We protect your personal information</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>Reports can be submitted anonymously</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>We don't share your details with third parties</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>You can request report status updates</span>
                    </li>
                  </ul>
                </div>
                
                <div>
                  <h3 className="font-semibold text-xl mb-4 text-blue-800">Your Safety:</h3>
                  <ul className="space-y-3 text-blue-700">
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>Don't engage with hate content directly</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>Report threats to local authorities</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>Use strong privacy settings on social media</span>
                    </li>
                    <li className="flex items-start space-x-3">
                      <CheckCircle className="h-5 w-5 text-blue-500 mt-0.5" />
                      <span>Seek support if you're targeted</span>
                    </li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Call to Action */}
        <section className="mb-12">
          <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50 shadow-lg">
            <CardContent className="p-8 text-center">
              <h2 className="text-3xl font-bold text-green-900 mb-4">Ready to Make a Difference?</h2>
              <p className="text-lg text-green-800 mb-6 max-w-3xl mx-auto">
                Join thousands of others who are standing up against Islamophobia and creating a safer online environment. 
                Together, we can combat hate and promote understanding.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button asChild size="lg" className="bg-green-600 hover:bg-green-700 text-lg px-8 py-3">
                  <RouterLink to="/submit">
                    Report Hate Content
                  </RouterLink>
                </Button>
                <Button asChild variant="outline" size="lg" className="border-green-600 text-green-600 hover:bg-green-50 text-lg px-8 py-3">
                  <RouterLink to="/donate">
                    Support Our Mission
                  </RouterLink>
                </Button>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
        <div className="text-center">
          <p className="text-gray-600 mb-4 text-lg">
            <strong>Faith Watch</strong> - Standing against Islamophobia, one report at a time.
          </p>
          <p className="text-sm text-gray-500">
            Last updated: January 2025 | For questions about our standards, contact us at standards@faithwatch.org
          </p>
        </div>
      </div>
    </div>
  );
}
