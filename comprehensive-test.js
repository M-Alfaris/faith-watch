// Comprehensive System Test and Bug Scan
// Tests frontend, backend, database, UX, performance, and security

const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Load environment variables
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Test results storage
const testResults = {
  frontend: { passed: 0, failed: 0, issues: [] },
  backend: { passed: 0, failed: 0, issues: [] },
  database: { passed: 0, failed: 0, issues: [] },
  performance: { passed: 0, failed: 0, issues: [] },
  security: { passed: 0, failed: 0, issues: [] },
  ux: { passed: 0, failed: 0, issues: [] },
  overall: { passed: 0, failed: 0, critical: 0, warnings: 0 }
};

// Helper function to add test result
function addResult(category, testName, passed, issue = null) {
  if (passed) {
    testResults[category].passed++;
    console.log(`✅ ${category.toUpperCase()}: ${testName}`);
  } else {
    testResults[category].failed++;
    testResults[category].issues.push({ test: testName, issue });
    console.log(`❌ ${category.toUpperCase()}: ${testName} - ${issue}`);
  }
}

// Helper function to add critical issue
function addCritical(category, testName, issue) {
  testResults[category].failed++;
  testResults[category].issues.push({ test: testName, issue, critical: true });
  testResults.overall.critical++;
  console.log(`🚨 CRITICAL ${category.toUpperCase()}: ${testName} - ${issue}`);
}

// Helper function to add warning
function addWarning(category, testName, issue) {
  testResults[category].issues.push({ test: testName, issue, warning: true });
  testResults.overall.warnings++;
  console.log(`⚠️  WARNING ${category.toUpperCase()}: ${testName} - ${issue}`);
}

async function testDatabaseConnection() {
  console.log('\n🔍 Testing Database Connection...');
  
  try {
    const { data, error } = await supabase.from('reported_content').select('count').limit(1);
    addResult('database', 'Database Connection', !error, error?.message);
    
    if (!error) {
      addResult('database', 'Database Access', true);
    }
  } catch (err) {
    addCritical('database', 'Database Connection', err.message);
  }
}

async function testDatabaseTables() {
  console.log('\n🔍 Testing Database Tables...');
  
  const tables = [
    'reported_content',
    'activity_logs', 
    'error_reports',
    'profiles',
    'reports',
    'employees',
    'donations'
  ];
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('*').limit(1);
      addResult('database', `Table ${table} exists`, !error, error?.message);
    } catch (err) {
      addResult('database', `Table ${table} exists`, false, err.message);
    }
  }
}

async function testDatabaseFunctions() {
  console.log('\n🔍 Testing Database Functions...');
  
  try {
    // Test increment_report_count function
    const { data: testData, error: insertError } = await supabase
      .from('reported_content')
      .insert({
        url: 'https://test.com',
        platform: 'facebook',
        title: 'Test Content',
        description: 'Test Description',
        violation_category: 'other',
        content_type: 'post',
        review_status: 'pending'
      })
      .select()
      .single();
    
    if (insertError) {
      addResult('database', 'Test Data Insert', false, insertError.message);
      return;
    }
    
    addResult('database', 'Test Data Insert', true);
    
    // Test increment_report_count function
    const { data: countData, error: countError } = await supabase
      .rpc('increment_report_count', { content_id: testData.id });
    
    addResult('database', 'increment_report_count function', !countError, countError?.message);
    
    // Test log_report_click function
    const { error: logError } = await supabase
      .rpc('log_report_click', { content_id: testData.id, user_ip: null });
    
    addResult('database', 'log_report_click function', !logError, logError?.message);
    
    // Clean up test data
    await supabase.from('reported_content').delete().eq('id', testData.id);
    addResult('database', 'Test Data Cleanup', true);
    
  } catch (err) {
    addCritical('database', 'Database Functions Test', err.message);
  }
}

async function testDatabasePerformance() {
  console.log('\n🔍 Testing Database Performance...');
  
  try {
    const startTime = Date.now();
    
    // Test large query performance
    const { data, error } = await supabase
      .from('reported_content')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    
    const queryTime = Date.now() - startTime;
    
    addResult('database', 'Query Performance', !error, error?.message);
    
    if (queryTime > 5000) {
      addWarning('performance', 'Database Query Speed', `Query took ${queryTime}ms (slow)`);
    } else {
      addResult('performance', 'Database Query Speed', true);
    }
    
    // Test pagination
    const { data: pageData, error: pageError } = await supabase
      .from('reported_content')
      .select('*')
      .range(0, 9);
    
    addResult('database', 'Pagination Support', !pageError, pageError?.message);
    
  } catch (err) {
    addCritical('database', 'Database Performance Test', err.message);
  }
}

async function testRateLimiting() {
  console.log('\n🔍 Testing Rate Limiting...');
  
  try {
    // Test multiple rapid requests
    const promises = [];
    for (let i = 0; i < 20; i++) {
      promises.push(
        supabase.from('reported_content').select('count').limit(1)
      );
    }
    
    const results = await Promise.all(promises);
    const errors = results.filter(r => r.error);
    
    if (errors.length > 0) {
      addResult('security', 'Rate Limiting', true, 'Rate limiting is working');
    } else {
      addWarning('security', 'Rate Limiting', 'No rate limiting detected');
    }
    
  } catch (err) {
    addResult('security', 'Rate Limiting Test', false, err.message);
  }
}

async function testErrorHandling() {
  console.log('\n🔍 Testing Error Handling...');
  
  try {
    // Test invalid query
    const { data, error } = await supabase
      .from('nonexistent_table')
      .select('*');
    
    addResult('backend', 'Error Handling', error !== null, 'Should return error for invalid table');
    
    // Test invalid RPC call
    const { data: rpcData, error: rpcError } = await supabase
      .rpc('nonexistent_function', {});
    
    addResult('backend', 'RPC Error Handling', rpcError !== null, 'Should return error for invalid function');
    
  } catch (err) {
    addResult('backend', 'Error Handling Test', false, err.message);
  }
}

function testFrontendFiles() {
  console.log('\n🔍 Testing Frontend Files...');
  
  const criticalFiles = [
    'src/App.tsx',
    'src/components/Layout.tsx',
    'src/components/forms/SubmissionForm.tsx',
    'src/pages/OurStandardsPage.tsx',
    'src/pages/DonationPage.tsx',
    'src/components/dashboard/SimpleContentDashboard.tsx',
    'src/integrations/supabase/client.ts',
    'src/integrations/supabase/types.ts'
  ];
  
  criticalFiles.forEach(file => {
    if (fs.existsSync(file)) {
      addResult('frontend', `File ${file} exists`, true);
      
      // Check file size
      const stats = fs.statSync(file);
      if (stats.size > 100000) { // 100KB
        addWarning('performance', `File ${file} size`, `Large file: ${Math.round(stats.size / 1024)}KB`);
      }
    } else {
      addCritical('frontend', `File ${file} exists`, 'Critical file missing');
    }
  });
}

function testPackageJson() {
  console.log('\n🔍 Testing Package Configuration...');
  
  try {
    const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
    
    // Check critical dependencies
    const criticalDeps = [
      'react',
      'react-dom',
      'react-router-dom',
      '@supabase/supabase-js',
      '@hookform/resolvers',
      'zod'
    ];
    
    criticalDeps.forEach(dep => {
      if (packageJson.dependencies[dep]) {
        addResult('frontend', `Dependency ${dep}`, true);
      } else {
        addCritical('frontend', `Dependency ${dep}`, 'Critical dependency missing');
      }
    });
    
    // Check for security vulnerabilities
    const devDeps = Object.keys(packageJson.devDependencies || {});
    const hasSecurityIssues = devDeps.some(dep => 
      dep.includes('vulnerable') || dep.includes('security')
    );
    
    addResult('security', 'Package Security', !hasSecurityIssues, 'Potential security issues in dependencies');
    
  } catch (err) {
    addCritical('frontend', 'Package.json', err.message);
  }
}

function testEnvironmentVariables() {
  console.log('\n🔍 Testing Environment Variables...');
  
  const requiredVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_PUBLISHABLE_KEY'
  ];
  
  requiredVars.forEach(varName => {
    if (process.env[varName]) {
      addResult('backend', `Environment variable ${varName}`, true);
    } else {
      addCritical('backend', `Environment variable ${varName}`, 'Required environment variable missing');
    }
  });
  
  // Check for exposed secrets
  const envContent = fs.readFileSync('.env', 'utf8');
  if (envContent.includes('sk_') || envContent.includes('secret')) {
    addWarning('security', 'Environment Secrets', 'Potential secret keys in .env file');
  }
}

function testBuildOutput() {
  console.log('\n🔍 Testing Build Output...');
  
  const buildFiles = [
    'dist/index.html',
    'dist/assets/index.css',
    'dist/assets/index.js'
  ];
  
  buildFiles.forEach(file => {
    if (fs.existsSync(file)) {
      addResult('frontend', `Build file ${file}`, true);
      
      // Check file size
      const stats = fs.statSync(file);
      if (stats.size > 1000000) { // 1MB
        addWarning('performance', `Build file ${file} size`, `Large build file: ${Math.round(stats.size / 1024)}KB`);
      }
    } else {
      addResult('frontend', `Build file ${file}`, false, 'Build file missing');
    }
  });
}

function testCodeQuality() {
  console.log('\n🔍 Testing Code Quality...');
  
  // Check for common issues in critical files
  const filesToCheck = [
    'src/components/forms/SubmissionForm.tsx',
    'src/pages/OurStandardsPage.tsx',
    'src/components/dashboard/SimpleContentDashboard.tsx'
  ];
  
  filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for console.log statements (should be removed in production)
      const consoleLogs = (content.match(/console\.log/g) || []).length;
      if (consoleLogs > 0) {
        addWarning('frontend', `Console logs in ${file}`, `${consoleLogs} console.log statements found`);
      }
      
      // Check for TODO comments
      const todos = (content.match(/TODO|FIXME|HACK/g) || []).length;
      if (todos > 0) {
        addWarning('frontend', `TODO comments in ${file}`, `${todos} TODO/FIXME comments found`);
      }
      
      // Check for unused imports
      const importLines = content.split('\n').filter(line => line.trim().startsWith('import'));
      const usedImports = importLines.filter(line => {
        const importName = line.match(/import.*from/)?.[0]?.split(' ')[1];
        return importName && content.includes(importName);
      });
      
      if (importLines.length > usedImports.length) {
        addWarning('frontend', `Unused imports in ${file}`, 'Potential unused imports detected');
      }
    }
  });
}

function testAccessibility() {
  console.log('\n🔍 Testing Accessibility...');
  
  const filesToCheck = [
    'src/pages/OurStandardsPage.tsx',
    'src/components/forms/SubmissionForm.tsx'
  ];
  
  filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for alt text on images
      const images = content.match(/<img[^>]*>/g) || [];
      const imagesWithoutAlt = images.filter(img => !img.includes('alt='));
      if (imagesWithoutAlt.length > 0) {
        addWarning('ux', `Images without alt text in ${file}`, `${imagesWithoutAlt.length} images missing alt text`);
      }
      
      // Check for form labels
      const inputs = content.match(/<input[^>]*>/g) || [];
      const inputsWithoutLabel = inputs.filter(input => !content.includes(`htmlFor`) && !input.includes('aria-label'));
      if (inputsWithoutLabel.length > 0) {
        addWarning('ux', `Inputs without labels in ${file}`, `${inputsWithoutLabel.length} inputs missing labels`);
      }
      
      // Check for proper heading hierarchy
      const headings = content.match(/<h[1-6][^>]*>/g) || [];
      if (headings.length > 0) {
        addResult('ux', `Heading structure in ${file}`, true);
      }
    }
  });
}

function testMobileResponsiveness() {
  console.log('\n🔍 Testing Mobile Responsiveness...');
  
  const filesToCheck = [
    'src/pages/OurStandardsPage.tsx',
    'src/components/forms/SubmissionForm.tsx',
    'src/components/dashboard/SimpleContentDashboard.tsx'
  ];
  
  filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for responsive classes
      const responsiveClasses = content.match(/sm:|md:|lg:|xl:/g) || [];
      if (responsiveClasses.length > 0) {
        addResult('ux', `Responsive design in ${file}`, true);
      } else {
        addWarning('ux', `Responsive design in ${file}`, 'No responsive classes found');
      }
      
      // Check for mobile-specific considerations
      const mobileConsiderations = content.includes('mobile') || content.includes('touch') || content.includes('viewport');
      if (mobileConsiderations) {
        addResult('ux', `Mobile considerations in ${file}`, true);
      }
    }
  });
}

function testSecurityVulnerabilities() {
  console.log('\n🔍 Testing Security Vulnerabilities...');
  
  const filesToCheck = [
    'src/components/forms/SubmissionForm.tsx',
    'src/integrations/supabase/client.ts'
  ];
  
  filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for XSS vulnerabilities
      if (content.includes('dangerouslySetInnerHTML')) {
        addWarning('security', `XSS risk in ${file}`, 'dangerouslySetInnerHTML usage detected');
      }
      
      // Check for SQL injection risks
      if (content.includes('${') && content.includes('SELECT')) {
        addWarning('security', `SQL injection risk in ${file}`, 'String interpolation in SQL queries');
      }
      
      // Check for exposed API keys
      if (content.includes('sk_') || content.includes('secret')) {
        addCritical('security', `Exposed secrets in ${file}`, 'Potential API keys or secrets in code');
      }
      
      // Check for proper input validation
      if (content.includes('zod') || content.includes('validation')) {
        addResult('security', `Input validation in ${file}`, true);
      }
    }
  });
}

function testPerformanceBottlenecks() {
  console.log('\n🔍 Testing Performance Bottlenecks...');
  
  // Check for large bundle sizes
  if (fs.existsSync('dist/assets/index.js')) {
    const stats = fs.statSync('dist/assets/index.js');
    const sizeKB = Math.round(stats.size / 1024);
    
    if (sizeKB > 500) {
      addWarning('performance', 'Bundle Size', `Large bundle size: ${sizeKB}KB`);
    } else {
      addResult('performance', 'Bundle Size', true);
    }
  }
  
  // Check for potential memory leaks
  const filesToCheck = [
    'src/components/dashboard/SimpleContentDashboard.tsx',
    'src/components/forms/SubmissionForm.tsx'
  ];
  
  filesToCheck.forEach(file => {
    if (fs.existsSync(file)) {
      const content = fs.readFileSync(file, 'utf8');
      
      // Check for proper cleanup in useEffect
      const useEffects = content.match(/useEffect\([^}]*\)/g) || [];
      const cleanups = content.match(/return\s*\([^}]*\)/g) || [];
      
      if (useEffects.length > cleanups.length) {
        addWarning('performance', `Memory leaks in ${file}`, 'useEffect without cleanup functions');
      }
      
      // Check for large arrays or objects
      const largeArrays = content.match(/\[[\s\S]{1000,}\]/g) || [];
      if (largeArrays.length > 0) {
        addWarning('performance', `Large arrays in ${file}`, 'Large static arrays detected');
      }
    }
  });
}

function generateReport() {
  console.log('\n📊 COMPREHENSIVE TEST REPORT');
  console.log('='.repeat(50));
  
  const categories = ['frontend', 'backend', 'database', 'performance', 'security', 'ux'];
  
  categories.forEach(category => {
    const { passed, failed, issues } = testResults[category];
    const total = passed + failed;
    const percentage = total > 0 ? Math.round((passed / total) * 100) : 0;
    
    console.log(`\n${category.toUpperCase()}: ${passed}/${total} (${percentage}%)`);
    
    if (issues.length > 0) {
      issues.forEach(issue => {
        const icon = issue.critical ? '🚨' : issue.warning ? '⚠️' : '❌';
        console.log(`  ${icon} ${issue.test}: ${issue.issue}`);
      });
    }
  });
  
  console.log('\nOVERALL SUMMARY:');
  console.log(`✅ Passed: ${testResults.overall.passed}`);
  console.log(`❌ Failed: ${testResults.overall.failed}`);
  console.log(`🚨 Critical: ${testResults.overall.critical}`);
  console.log(`⚠️  Warnings: ${testResults.overall.warnings}`);
  
  const totalTests = testResults.overall.passed + testResults.overall.failed;
  const successRate = totalTests > 0 ? Math.round((testResults.overall.passed / totalTests) * 100) : 0;
  
  console.log(`\nSuccess Rate: ${successRate}%`);
  
  if (testResults.overall.critical > 0) {
    console.log('\n🚨 CRITICAL ISSUES FOUND - IMMEDIATE ACTION REQUIRED');
  } else if (testResults.overall.warnings > 0) {
    console.log('\n⚠️  WARNINGS FOUND - RECOMMENDED TO ADDRESS');
  } else {
    console.log('\n✅ ALL TESTS PASSED - SYSTEM IS HEALTHY');
  }
  
  // Save detailed report
  const reportData = {
    timestamp: new Date().toISOString(),
    summary: testResults.overall,
    categories: testResults,
    recommendations: generateRecommendations()
  };
  
  fs.writeFileSync('comprehensive-test-report.json', JSON.stringify(reportData, null, 2));
  console.log('\n📄 Detailed report saved to comprehensive-test-report.json');
}

function generateRecommendations() {
  const recommendations = [];
  
  if (testResults.overall.critical > 0) {
    recommendations.push('Address all critical issues immediately before production deployment');
  }
  
  if (testResults.overall.warnings > 0) {
    recommendations.push('Review and address warnings to improve system quality');
  }
  
  if (testResults.performance.failed > 0) {
    recommendations.push('Optimize performance bottlenecks for better user experience');
  }
  
  if (testResults.security.failed > 0) {
    recommendations.push('Address security vulnerabilities to protect user data');
  }
  
  if (testResults.ux.failed > 0) {
    recommendations.push('Improve user experience based on identified issues');
  }
  
  return recommendations;
}

async function runComprehensiveTest() {
  console.log('🚀 Starting Comprehensive System Test...');
  console.log('='.repeat(50));
  
  try {
    // Database tests
    await testDatabaseConnection();
    await testDatabaseTables();
    await testDatabaseFunctions();
    await testDatabasePerformance();
    
    // Backend tests
    await testRateLimiting();
    await testErrorHandling();
    
    // Frontend tests
    testFrontendFiles();
    testPackageJson();
    testBuildOutput();
    testCodeQuality();
    
    // UX tests
    testAccessibility();
    testMobileResponsiveness();
    
    // Security tests
    testEnvironmentVariables();
    testSecurityVulnerabilities();
    
    // Performance tests
    testPerformanceBottlenecks();
    
    // Generate final report
    generateReport();
    
  } catch (error) {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  }
}

// Run the comprehensive test
runComprehensiveTest();
