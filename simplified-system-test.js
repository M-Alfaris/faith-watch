// Simplified System Test for FaithWatch (No API Keys Required)
import fs from 'fs';
import path from 'path';

// Test results storage
const testResults = {
  passed: 0,
  failed: 0,
  total: 0,
  details: []
};

function logTest(testName, status, message = '', details = {}) {
  testResults.total++;
  if (status === 'PASS') {
    testResults.passed++;
    console.log(`✅ ${testName}: ${message}`);
  } else {
    testResults.failed++;
    console.log(`❌ ${testName}: ${message}`);
  }
  
  testResults.details.push({
    name: testName,
    status,
    message,
    details,
    timestamp: new Date().toISOString()
  });
}

async function testConfigurationSystem() {
  console.log('\n🔧 Testing Configuration System...\n');
  
  try {
    // Test 1: Check if config file exists
    const configPath = path.join(process.cwd(), 'config', 'site.yaml');
    if (fs.existsSync(configPath)) {
      logTest('Config File Exists', 'PASS', 'site.yaml found');
      
      // Test 2: Check YAML syntax
      const yaml = await import('js-yaml');
      const configContent = fs.readFileSync(configPath, 'utf8');
      try {
        const config = yaml.load(configContent);
        logTest('YAML Syntax Valid', 'PASS', 'Configuration file is valid YAML');
        
        // Test 3: Check required sections
        const requiredSections = ['site', 'seo', 'indexing', 'content', 'security', 'analytics', 'payments', 'database', 'email', 'social_media', 'legal', 'development', 'maintenance'];
        const missingSections = requiredSections.filter(section => !config[section]);
        
        if (missingSections.length === 0) {
          logTest('Required Sections Present', 'PASS', 'All required configuration sections found');
        } else {
          logTest('Required Sections Present', 'FAIL', `Missing sections: ${missingSections.join(', ')}`);
        }
        
        // Test 4: Check site information
        if (config.site && config.site.name && config.site.title && config.site.description) {
          logTest('Site Information Complete', 'PASS', `Site: ${config.site.name}`);
        } else {
          logTest('Site Information Complete', 'FAIL', 'Missing required site information');
        }
        
        // Test 5: Check SEO configuration
        if (config.seo && config.seo.meta_title && config.seo.meta_description) {
          logTest('SEO Configuration Complete', 'PASS', 'SEO meta tags configured');
        } else {
          logTest('SEO Configuration Complete', 'FAIL', 'Missing SEO configuration');
        }
        
      } catch (yamlError) {
        logTest('YAML Syntax Valid', 'FAIL', `YAML parsing error: ${yamlError.message}`);
      }
    } else {
      logTest('Config File Exists', 'FAIL', 'site.yaml not found');
    }
    
    // Test 6: Check TypeScript configuration files
    const tsConfigFiles = [
      'src/config/siteConfig.ts',
      'src/hooks/useSiteConfig.ts',
      'src/components/SEOHead.tsx',
      'src/components/MaintenanceMode.tsx',
      'src/utils/configUtils.ts',
      'src/utils/robotsTxtGenerator.ts',
      'src/utils/sitemapGenerator.ts',
      'src/pages/ConfigManagement.tsx'
    ];
    
    let tsFilesExist = 0;
    for (const file of tsConfigFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        tsFilesExist++;
        logTest(`TypeScript File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`TypeScript File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (tsFilesExist === tsConfigFiles.length) {
      logTest('TypeScript Config Files', 'PASS', `All ${tsConfigFiles.length} TypeScript files exist`);
    } else {
      logTest('TypeScript Config Files', 'FAIL', `Only ${tsFilesExist}/${tsConfigFiles.length} TypeScript files exist`);
    }
    
  } catch (error) {
    logTest('Configuration System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testFrontendBuild() {
  console.log('\n🏗️ Testing Frontend Build...\n');
  
  try {
    // Test 1: Check if dist directory exists
    const distPath = path.join(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      logTest('Dist Directory', 'PASS', 'Build directory exists');
      
      // Test 2: Check for index.html
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        logTest('Index HTML', 'PASS', 'index.html exists');
      } else {
        logTest('Index HTML', 'FAIL', 'index.html not found');
      }
      
      // Test 3: Check for assets directory
      const assetsPath = path.join(distPath, 'assets');
      if (fs.existsSync(assetsPath)) {
        logTest('Assets Directory', 'PASS', 'Assets directory exists');
        
        // Test 4: Check for JS and CSS files
        const assetsFiles = fs.readdirSync(assetsPath);
        const jsFiles = assetsFiles.filter(file => file.endsWith('.js'));
        const cssFiles = assetsFiles.filter(file => file.endsWith('.css'));
        
        if (jsFiles.length > 0) {
          logTest('JavaScript Bundle', 'PASS', `Found ${jsFiles.length} JS file(s)`);
        } else {
          logTest('JavaScript Bundle', 'FAIL', 'No JS files found');
        }
        
        if (cssFiles.length > 0) {
          logTest('CSS Bundle', 'PASS', `Found ${cssFiles.length} CSS file(s)`);
        } else {
          logTest('CSS Bundle', 'FAIL', 'No CSS files found');
        }
        
      } else {
        logTest('Assets Directory', 'FAIL', 'Assets directory not found');
      }
    } else {
      logTest('Dist Directory', 'FAIL', 'Build directory not found');
    }
    
    // Test 5: Check package.json dependencies
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    if (fs.existsSync(packageJsonPath)) {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const requiredDeps = ['react', 'react-dom', 'react-router-dom', 'js-yaml', 'react-helmet-async'];
      
      let depsInstalled = 0;
      for (const dep of requiredDeps) {
        if (packageJson.dependencies[dep] || packageJson.devDependencies[dep]) {
          depsInstalled++;
          logTest(`Dependency ${dep}`, 'PASS', 'Installed');
        } else {
          logTest(`Dependency ${dep}`, 'FAIL', 'Not installed');
        }
      }
      
      if (depsInstalled === requiredDeps.length) {
        logTest('Dependencies', 'PASS', 'All required dependencies installed');
      } else {
        logTest('Dependencies', 'FAIL', `Only ${depsInstalled}/${requiredDeps.length} dependencies installed`);
      }
    }
    
  } catch (error) {
    logTest('Frontend Build', 'FAIL', `Error: ${error.message}`);
  }
}

async function testSEOFiles() {
  console.log('\n🔍 Testing SEO Files...\n');
  
  try {
    // Test 1: Check robots.txt
    const robotsPath = path.join(process.cwd(), 'public', 'robots.txt');
    if (fs.existsSync(robotsPath)) {
      const robotsContent = fs.readFileSync(robotsPath, 'utf8');
      if (robotsContent.includes('User-agent:') && robotsContent.includes('Disallow:')) {
        logTest('Robots.txt', 'PASS', 'Valid robots.txt file');
      } else {
        logTest('Robots.txt', 'FAIL', 'Invalid robots.txt format');
      }
    } else {
      logTest('Robots.txt', 'FAIL', 'robots.txt not found');
    }
    
    // Test 2: Check sitemap.xml
    const sitemapPath = path.join(process.cwd(), 'public', 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
      if (sitemapContent.includes('<?xml') && sitemapContent.includes('<urlset')) {
        logTest('Sitemap.xml', 'PASS', 'Valid sitemap.xml file');
      } else {
        logTest('Sitemap.xml', 'FAIL', 'Invalid sitemap.xml format');
      }
    } else {
      logTest('Sitemap.xml', 'FAIL', 'sitemap.xml not found');
    }
    
  } catch (error) {
    logTest('SEO Files', 'FAIL', `Error: ${error.message}`);
  }
}

async function testAuthentication() {
  console.log('\n🔐 Testing Authentication System...\n');
  
  try {
    // Test 1: Check auth files
    const authFiles = [
      'src/contexts/AuthContext.tsx',
      'src/components/ProtectedRoute.tsx',
      'src/components/UserMenu.tsx',
      'src/pages/Login.tsx',
      'src/pages/Signup.tsx',
      'src/pages/ForgotPassword.tsx',
      'src/pages/ResetPassword.tsx'
    ];
    
    let authFilesExist = 0;
    for (const file of authFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        authFilesExist++;
        logTest(`Auth File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Auth File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (authFilesExist === authFiles.length) {
      logTest('Authentication Files', 'PASS', 'All authentication files exist');
    } else {
      logTest('Authentication Files', 'FAIL', `Only ${authFilesExist}/${authFiles.length} auth files exist`);
    }
    
  } catch (error) {
    logTest('Authentication System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testContentScanning() {
  console.log('\n🔍 Testing Content Scanning System...\n');
  
  try {
    // Test 1: Check if content scanner files exist
    const scannerFiles = [
      'src/lib/contentScanner.ts',
      'supabase/functions/content-scanner/index.ts',
      'src/components/admin/ContentScannerAdmin.tsx'
    ];
    
    let scannerFilesExist = 0;
    for (const file of scannerFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        scannerFilesExist++;
        logTest(`Scanner File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Scanner File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (scannerFilesExist === scannerFiles.length) {
      logTest('Content Scanner Files', 'PASS', 'All scanner files exist');
    } else {
      logTest('Content Scanner Files', 'FAIL', `Only ${scannerFilesExist}/${scannerFiles.length} files exist`);
    }
    
  } catch (error) {
    logTest('Content Scanning System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testRateLimiting() {
  console.log('\n⏱️ Testing Rate Limiting...\n');
  
  try {
    // Test 1: Check rate limiter files
    const rateLimitFiles = [
      'src/utils/rateLimiter.ts',
      'src/utils/errorMonitor.ts'
    ];
    
    let rateLimitFilesExist = 0;
    for (const file of rateLimitFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        rateLimitFilesExist++;
        logTest(`Rate Limit File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Rate Limit File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (rateLimitFilesExist === rateLimitFiles.length) {
      logTest('Rate Limiting Files', 'PASS', 'All rate limiting files exist');
    } else {
      logTest('Rate Limiting Files', 'FAIL', `Only ${rateLimitFilesExist}/${rateLimitFiles.length} files exist`);
    }
    
  } catch (error) {
    logTest('Rate Limiting', 'FAIL', `Error: ${error.message}`);
  }
}

async function testDonationSystem() {
  console.log('\n💳 Testing Donation System...\n');
  
  try {
    // Test 1: Check donation files
    const donationFiles = [
      'src/pages/DonationPage.tsx',
      'src/utils/stripe.ts'
    ];
    
    let donationFilesExist = 0;
    for (const file of donationFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        donationFilesExist++;
        logTest(`Donation File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`Donation File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (donationFilesExist === donationFiles.length) {
      logTest('Donation System Files', 'PASS', 'All donation files exist');
    } else {
      logTest('Donation System Files', 'FAIL', `Only ${donationFilesExist}/${donationFiles.length} files exist`);
    }
    
  } catch (error) {
    logTest('Donation System', 'FAIL', `Error: ${error.message}`);
  }
}

async function testAppStructure() {
  console.log('\n📱 Testing App Structure...\n');
  
  try {
    // Test 1: Check main app files
    const appFiles = [
      'src/App.tsx',
      'src/components/Layout.tsx',
      'src/pages/Index.tsx',
      'src/pages/Submit.tsx',
      'src/pages/PublicDashboard.tsx',
      'src/pages/OurStandardsPage.tsx'
    ];
    
    let appFilesExist = 0;
    for (const file of appFiles) {
      const filePath = path.join(process.cwd(), file);
      if (fs.existsSync(filePath)) {
        appFilesExist++;
        logTest(`App File ${file}`, 'PASS', 'File exists');
      } else {
        logTest(`App File ${file}`, 'FAIL', 'File not found');
      }
    }
    
    if (appFilesExist === appFiles.length) {
      logTest('App Structure Files', 'PASS', 'All main app files exist');
    } else {
      logTest('App Structure Files', 'FAIL', `Only ${appFilesExist}/${appFiles.length} files exist`);
    }
    
  } catch (error) {
    logTest('App Structure', 'FAIL', `Error: ${error.message}`);
  }
}

async function runSimplifiedSystemTest() {
  console.log('🚀 Starting Simplified System Test for FaithWatch\n');
  console.log('=' .repeat(60));
  
  const startTime = Date.now();
  
  try {
    await testConfigurationSystem();
    await testFrontendBuild();
    await testSEOFiles();
    await testAuthentication();
    await testContentScanning();
    await testRateLimiting();
    await testDonationSystem();
    await testAppStructure();
    
  } catch (error) {
    console.error('❌ System test failed:', error);
  }
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  // Generate summary
  console.log('\n' + '=' .repeat(60));
  console.log('📊 SIMPLIFIED SYSTEM TEST SUMMARY');
  console.log('=' .repeat(60));
  console.log(`⏱️  Duration: ${duration.toFixed(2)} seconds`);
  console.log(`✅ Passed: ${testResults.passed}`);
  console.log(`❌ Failed: ${testResults.failed}`);
  console.log(`📈 Total: ${testResults.total}`);
  console.log(`🎯 Success Rate: ${((testResults.passed / testResults.total) * 100).toFixed(1)}%`);
  
  // Show failed tests
  const failedTests = testResults.details.filter(test => test.status === 'FAIL');
  if (failedTests.length > 0) {
    console.log('\n❌ FAILED TESTS:');
    failedTests.forEach(test => {
      console.log(`   • ${test.name}: ${test.message}`);
    });
  }
  
  // Overall status
  if (testResults.failed === 0) {
    console.log('\n🎉 ALL TESTS PASSED! System is ready for production.');
  } else if (testResults.failed <= 3) {
    console.log('\n⚠️  Most tests passed. Review failed tests and fix issues.');
  } else {
    console.log('\n🚨 Multiple test failures detected. System needs attention.');
  }
  
  // Save detailed results
  const resultsPath = path.join(process.cwd(), 'simplified-test-results.json');
  fs.writeFileSync(resultsPath, JSON.stringify(testResults, null, 2));
  console.log(`\n📄 Detailed results saved to: ${resultsPath}`);
  
  return testResults;
}

// Run the test
runSimplifiedSystemTest().catch(console.error);
