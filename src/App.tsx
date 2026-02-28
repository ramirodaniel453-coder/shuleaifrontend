/**
 * ShuleAI - Complete School Intelligence System
 * ==============================================
 * Main Application Component with all dashboards
 * Features: Color-coded UI, Charts, Attendance, Marks, Analytics
 */

import React, { useState, useEffect, useMemo } from 'react';
import { Toaster, toast } from 'sonner';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';
import Papa from 'papaparse';
import {
  Shield, GraduationCap, Users, BookOpen, Crown, School as SchoolIcon, UserPlus, Trash2, CheckCircle, XCircle,
  LogOut, Menu, Upload, FileSpreadsheet, Calendar,
  TrendingUp, TrendingDown, Minus, AlertTriangle, Clock, Bell, Settings, User, FileText, BarChart3, PieChart as PieChartIcon,
  Activity, Award, BookMarked, Calculator, Home, Sparkles,
  Lightbulb, Info, ArrowRight, Target, UserCheck, AlertCircle
} from 'lucide-react';

// UI Components
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';

// Hooks and Store
import { useAppStore, initializeDefaultData } from '@/store';
import { useMobile } from '@/hooks/useMobile';
import { ROLE_CONFIG, CURRICULUM_OPTIONS, CHART_COLORS, EDUCATION_TIPS } from '@/constants';
import type {
  UserRole, CurriculumSystem, AttendanceStatus, PerformanceLevel, RiskLevel,
  AdminUser, TeacherUser, ParentUser, StudentUser
} from '@/types';

// ============================================================================
// COLOR SYSTEM
// ============================================================================

const COLORS = {
  red: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200', icon: 'text-red-500', solid: '#ef4444', light: '#fee2e2' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200', icon: 'text-blue-500', solid: '#3b82f6', light: '#dbeafe' },
  green: { bg: 'bg-green-50', text: 'text-green-600', border: 'border-green-200', icon: 'text-green-500', solid: '#10b981', light: '#d1fae5' },
  yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200', icon: 'text-yellow-500', solid: '#f59e0b', light: '#fef3c7' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200', icon: 'text-purple-500', solid: '#8b5cf6', light: '#ede9fe' },
  orange: { bg: 'bg-orange-50', text: 'text-orange-600', border: 'border-orange-200', icon: 'text-orange-500', solid: '#f97316', light: '#ffedd5' },
  gray: { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', icon: 'text-gray-500', solid: '#6b7280', light: '#f3f4f6' },
};

// Helper functions for color coding
const getPerformanceColor = (level: PerformanceLevel | string) => {
  switch (level) {
    case 'excelling': return COLORS.green;
    case 'average': return COLORS.blue;
    case 'struggling': return COLORS.yellow;
    case 'at-risk': return COLORS.red;
    default: return COLORS.gray;
  }
};

const getRiskColor = (level: RiskLevel | string) => {
  switch (level) {
    case 'low': return COLORS.green;
    case 'medium': return COLORS.blue;
    case 'high': return COLORS.yellow;
    case 'critical': return COLORS.red;
    default: return COLORS.gray;
  }
};

const getAttendanceColor = (rate: number) => {
  if (rate >= 90) return COLORS.green;
  if (rate >= 75) return COLORS.blue;
  if (rate >= 60) return COLORS.yellow;
  return COLORS.red;
};

const getGradeColor = (grade: string) => {
  if (['A', 'A-'].includes(grade)) return COLORS.green;
  if (['B+', 'B', 'B-'].includes(grade)) return COLORS.blue;
  if (['C+', 'C', 'C-'].includes(grade)) return COLORS.yellow;
  return COLORS.red;
};

// ============================================================================
// REUSABLE UI COMPONENTS
// ============================================================================

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: typeof COLORS.red;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, subtitle, icon, color, trend, trendValue }) => (
  <Card className={`${color.border} border-2`}>
    <CardContent className="p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium ${color.text}`}>{title}</p>
          <h3 className="text-3xl font-bold mt-2">{value}</h3>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-sm ${
              trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-600' : 'text-gray-600'
            }`}>
              {trend === 'up' ? <TrendingUp className="w-4 h-4" /> : 
               trend === 'down' ? <TrendingDown className="w-4 h-4" /> : 
               <Minus className="w-4 h-4" />}
              {trendValue}
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color.bg}`}>
          <div className={color.icon}>{icon}</div>
        </div>
      </div>
    </CardContent>
  </Card>
);

const PerformanceBadge: React.FC<{ level: PerformanceLevel }> = ({ level }) => {
  const color = getPerformanceColor(level);
  const labels: Record<PerformanceLevel, string> = {
    excelling: 'Excelling',
    average: 'Average',
    struggling: 'Struggling',
    'at-risk': 'At Risk'
  };
  return (
    <Badge className={`${color.bg} ${color.text} border ${color.border}`}>
      {labels[level]}
    </Badge>
  );
};

const RiskBadge: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const color = getRiskColor(level);
  const labels: Record<RiskLevel, string> = {
    low: 'Low Risk',
    medium: 'Medium Risk',
    high: 'High Risk',
    critical: 'Critical'
  };
  return (
    <Badge className={`${color.bg} ${color.text} border ${color.border}`}>
      <AlertTriangle className="w-3 h-3 mr-1" />
      {labels[level]}
    </Badge>
  );
};

const AttendanceBadge: React.FC<{ rate: number }> = ({ rate }) => {
  const color = getAttendanceColor(rate);
  return (
    <Badge className={`${color.bg} ${color.text} border ${color.border}`}>
      <UserCheck className="w-3 h-3 mr-1" />
      {rate}%
    </Badge>
  );
};

const GradeBadge: React.FC<{ grade: string }> = ({ grade }) => {
  const color = getGradeColor(grade);
  return (
    <Badge className={`${color.bg} ${color.text} border ${color.border} font-bold`}>
      {grade}
    </Badge>
  );
};

// ============================================================================
// CHART COMPONENTS
// ============================================================================

const PerformancePieChart: React.FC<{ data: { name: string; value: number; color: string }[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={250}>
    <PieChart>
      <Pie
        data={data}
        cx="50%"
        cy="50%"
        innerRadius={60}
        outerRadius={80}
        paddingAngle={5}
        dataKey="value"
      >
        {data.map((entry, index) => (
          <Cell key={`cell-${index}`} fill={entry.color} />
        ))}
      </Pie>
      <Tooltip />
      <Legend />
    </PieChart>
  </ResponsiveContainer>
);



const SubjectRadarChart: React.FC<{ data: { subject: string; score: number; fullMark: number }[] }> = ({ data }) => (
  <ResponsiveContainer width="100%" height={250}>
    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
      <PolarGrid />
      <PolarAngleAxis dataKey="subject" />
      <PolarRadiusAxis angle={30} domain={[0, 100]} />
      <Radar name="Score" dataKey="score" stroke={CHART_COLORS.primary} fill={CHART_COLORS.primary} fillOpacity={0.6} />
      <Tooltip />
    </RadarChart>
  </ResponsiveContainer>
);

// ============================================================================
// MOBILE NAVIGATION COMPONENTS
// ============================================================================

const MobileHeader: React.FC<{ title: string; onMenuClick: () => void }> = ({ title, onMenuClick }) => (
  <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-50 flex items-center justify-between px-4">
    <div className="flex items-center gap-3">
      <Button variant="ghost" size="icon" onClick={onMenuClick}>
        <Menu className="w-6 h-6" />
      </Button>
      <span className="font-bold text-lg">{title}</span>
    </div>
    <div className="w-10" />
  </header>
);



// ============================================================================
// LANDING PAGE
// ============================================================================

const LandingPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const features = [
    { icon: <Shield className="w-6 h-6" />, title: 'Admin Dashboard', desc: 'Complete school oversight and management', color: COLORS.red },
    { icon: <GraduationCap className="w-6 h-6" />, title: 'Teacher Portal', desc: 'Marks, attendance, and analytics', color: COLORS.blue },
    { icon: <Users className="w-6 h-6" />, title: 'Parent Access', desc: 'Track progress and receive alerts', color: COLORS.yellow },
    { icon: <BookOpen className="w-6 h-6" />, title: 'Student Portal', desc: 'Learning materials and progress tracking', color: COLORS.green },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Hero Section */}
      <header className="container mx-auto px-4 py-8">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <SchoolIcon className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                ShuleAI
              </h1>
              <p className="text-sm text-muted-foreground">Complete School Intelligence</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => onNavigate('login')}>Login</Button>
            <Button onClick={() => onNavigate('register-school')}>Register School</Button>
          </div>
        </nav>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero */}
        <section className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Transform Your School
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            The complete school management system with AI-powered analytics, 
            real-time attendance tracking, and comprehensive performance insights.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Button size="lg" onClick={() => onNavigate('register-school')} className="gap-2">
              <SchoolIcon className="w-5 h-5" />
              Register Your School
            </Button>
            <Button size="lg" variant="outline" onClick={() => onNavigate('login')} className="gap-2">
              <User className="w-5 h-5" />
              Sign In
            </Button>
          </div>
        </section>

        {/* Features Grid */}
        <section className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className={`${feature.color.border} border-2 hover:shadow-lg transition-shadow cursor-pointer`}
                  onClick={() => onNavigate('login')}>
              <CardContent className="p-6">
                <div className={`w-14 h-14 rounded-xl ${feature.color.bg} flex items-center justify-center mb-4 ${feature.color.icon}`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.desc}</p>
              </CardContent>
            </Card>
          ))}
        </section>

        {/* Stats Section */}
        <section className="grid md:grid-cols-4 gap-6 mb-16">
          <StatCard title="Schools Registered" value="500+" icon={<SchoolIcon className="w-6 h-6" />} color={COLORS.blue} />
          <StatCard title="Active Students" value="50,000+" icon={<BookOpen className="w-6 h-6" />} color={COLORS.green} />
          <StatCard title="Teachers" value="5,000+" icon={<GraduationCap className="w-6 h-6" />} color={COLORS.purple} />
          <StatCard title="Parents Connected" value="45,000+" icon={<Users className="w-6 h-6" />} color={COLORS.yellow} />
        </section>

        {/* Demo Credentials */}
        <section className="max-w-2xl mx-auto">
          <Card className="border-2 border-dashed">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                Demo Credentials
              </CardTitle>
              <CardDescription>Use these credentials to explore the system</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                  <p className="font-semibold text-red-600 mb-2">Admin</p>
                  <p className="text-sm">admin@demo.com / password</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="font-semibold text-blue-600 mb-2">Teacher</p>
                  <p className="text-sm">teacher@demo.com / password</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                  <p className="font-semibold text-yellow-600 mb-2">Parent</p>
                  <p className="text-sm">parent@demo.com / password</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="font-semibold text-green-600 mb-2">Student</p>
                  <p className="text-sm">ELIMU-2025-001 / password</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-16">
        <div className="container mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-3 mb-4">
            <SchoolIcon className="w-8 h-8" />
            <span className="text-2xl font-bold">ShuleAI</span>
          </div>
          <p className="text-gray-400">Empowering education through intelligent technology</p>
          <p className="text-gray-500 text-sm mt-4">© 2025 ShuleAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

// ============================================================================
// LOGIN PAGE
// ============================================================================

const LoginPage: React.FC<{ onNavigate: (page: string) => void; onLogin: () => void }> = ({ onNavigate, onLogin }) => {
  const [role, setRole] = useState<UserRole>('admin');
  const [email, setEmail] = useState('');
  const [elimuId, setElimuId] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const login = useAppStore((state) => state.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const credentials: { email?: string; elimuId?: string; password: string; role: string } = {
      password,
      role,
    };

    if (role === 'student') {
      credentials.elimuId = elimuId;
    } else {
      credentials.email = email;
    }

    const success = login(credentials);

    if (success) {
      toast.success('Welcome back!');
      onLogin();
    } else {
      toast.error('Invalid credentials. Please try again.');
    }

    setIsLoading(false);
  };

  const roleConfig = ROLE_CONFIG[role];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className={`w-16 h-16 mx-auto rounded-xl bg-gradient-to-br ${roleConfig.gradient} flex items-center justify-center mb-4`}>
            {role === 'admin' && <Shield className="w-8 h-8 text-white" />}
            {role === 'teacher' && <GraduationCap className="w-8 h-8 text-white" />}
            {role === 'parent' && <Users className="w-8 h-8 text-white" />}
            {role === 'student' && <BookOpen className="w-8 h-8 text-white" />}
            {role === 'super' && <Crown className="w-8 h-8 text-white" />}
          </div>
          <CardTitle className="text-2xl">Welcome Back</CardTitle>
          <CardDescription>Sign in to your {roleConfig.name} account</CardDescription>
        </CardHeader>

        <CardContent>
          <Tabs value={role} onValueChange={(v) => setRole(v as UserRole)} className="mb-6">
            <TabsList className="grid grid-cols-5">
              <TabsTrigger value="admin"><Shield className="w-4 h-4" /></TabsTrigger>
              <TabsTrigger value="teacher"><GraduationCap className="w-4 h-4" /></TabsTrigger>
              <TabsTrigger value="parent"><Users className="w-4 h-4" /></TabsTrigger>
              <TabsTrigger value="student"><BookOpen className="w-4 h-4" /></TabsTrigger>
              <TabsTrigger value="super"><Crown className="w-4 h-4" /></TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSubmit} className="space-y-4">
            {role === 'student' ? (
              <div className="space-y-2">
                <Label htmlFor="elimuId">ELIMU ID</Label>
                <Input
                  id="elimuId"
                  placeholder="ELIMU-2025-001"
                  value={elimuId}
                  onChange={(e) => setElimuId(e.target.value)}
                  required
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@school.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>Demo: {role === 'student' ? 'ELIMU-2025-001 / password' : `${role}@demo.com / password`}</p>
          </div>
        </CardContent>

        <CardFooter className="justify-center">
          <Button variant="link" onClick={() => onNavigate('landing')}>
            Back to Home
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};


// ============================================================================
// SCHOOL REGISTRATION PAGE
// ============================================================================

const SchoolRegistrationPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    system: '844' as CurriculumSystem,
    adminName: '',
    adminEmail: '',
    adminPassword: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const registerSchool = useAppStore((state) => state.registerSchool);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    registerSchool(formData);
    toast.success('School registration submitted for approval!');
    onNavigate('login');
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <Button variant="ghost" onClick={() => onNavigate('landing')} className="mb-6">
          <ArrowRight className="w-4 h-4 mr-2 rotate-180" />
          Back
        </Button>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-3">
              <SchoolIcon className="w-8 h-8 text-blue-600" />
              Register Your School
            </CardTitle>
            <CardDescription>
              Fill in the details below to register your school with ShuleAI
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <SchoolIcon className="w-5 h-5 text-blue-500" />
                  School Information
                </h3>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">School Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Sunshine Primary School"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="+254..."
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Full school address"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="system">Curriculum System *</Label>
                  <Select
                    value={formData.system}
                    onValueChange={(v) => setFormData({ ...formData, system: v as CurriculumSystem })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CURRICULUM_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <h3 className="font-semibold text-lg flex items-center gap-2">
                  <User className="w-5 h-5 text-purple-500" />
                  Administrator Details
                </h3>

                <div className="space-y-2">
                  <Label htmlFor="adminName">Admin Name *</Label>
                  <Input
                    id="adminName"
                    value={formData.adminName}
                    onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                    placeholder="Full name"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminEmail">Admin Email *</Label>
                  <Input
                    id="adminEmail"
                    type="email"
                    value={formData.adminEmail}
                    onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                    placeholder="admin@school.com"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adminPassword">Password *</Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    value={formData.adminPassword}
                    onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                    placeholder="Create a secure password"
                    required
                  />
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Register School'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

// ============================================================================
// ADMIN DASHBOARD
// ============================================================================

const AdminDashboard: React.FC = () => {
  const { isMobile } = useMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = useAppStore((state) => state.currentUser) as AdminUser;
  const currentSchool = useAppStore((state) => state.schools.find((s) => s.code === user?.schoolCode));
  const teachers = useAppStore((state) => state.getTeachersBySchool(user?.schoolCode || ''));
  const students = useAppStore((state) => state.getStudentsBySchool(user?.schoolCode || ''));
  const pendingRequests = useAppStore((state) =>
    state.teacherRequests.filter((r) => r.schoolCode === user?.schoolCode && r.status === 'pending')
  );

  const stats = useAppStore((state) => state.getAdminStats(user?.schoolCode || ''));
  const approveTeacherRequest = useAppStore((state) => state.approveTeacherRequest);
  const denyTeacherRequest = useAppStore((state) => state.denyTeacherRequest);
  const addTeacherManually = useAppStore((state) => state.addTeacherManually);
  const updateSchoolCurriculum = useAppStore((state) => state.updateSchoolCurriculum);
  const suspendSchool = useAppStore((state) => state.suspendSchool);

  const [newTeacher, setNewTeacher] = useState({ name: '', email: '', subjects: '', qualification: '' });
  const [showAddTeacher, setShowAddTeacher] = useState(false);

  // Calculate performance distribution
  const classPerformance = useMemo(() => {
    const performances = students.map((s) => {
      const perf = useAppStore.getState().getStudentPerformance(s.id);
      return perf?.performanceLevel || 'average';
    });
    return {
      excelling: performances.filter((p) => p === 'excelling').length,
      average: performances.filter((p) => p === 'average').length,
      struggling: performances.filter((p) => p === 'struggling').length,
      atRisk: performances.filter((p) => p === 'at-risk').length,
    };
  }, [students]);

  const performanceChartData = [
    { name: 'Excelling', value: classPerformance.excelling, color: COLORS.green.solid },
    { name: 'Average', value: classPerformance.average, color: COLORS.blue.solid },
    { name: 'Struggling', value: classPerformance.struggling, color: COLORS.yellow.solid },
    { name: 'At Risk', value: classPerformance.atRisk, color: COLORS.red.solid },
  ];

  const handleCurriculumChange = (newSystem: CurriculumSystem) => {
    if (currentSchool) {
      updateSchoolCurriculum(currentSchool.id, newSystem);
      toast.success(`Curriculum updated to ${CURRICULUM_OPTIONS.find((c) => c.value === newSystem)?.label}`);
    }
  };

  const handleAddTeacher = () => {
    if (!newTeacher.name || !newTeacher.email) {
      toast.error('Please fill in all required fields');
      return;
    }
    addTeacherManually({
      ...newTeacher,
      schoolCode: user.schoolCode || '',
      subjects: newTeacher.subjects.split(',').map((s) => s.trim()),
    });
    toast.success('Teacher added successfully');
    setNewTeacher({ name: '', email: '', subjects: '', qualification: '' });
    setShowAddTeacher(false);
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'teachers', label: 'Teachers', icon: <GraduationCap className="w-5 h-5" /> },
    { id: 'students', label: 'Students', icon: <BookOpen className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-white border-r h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-700 rounded-lg flex items-center justify-center">
            <Shield className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">{currentSchool?.name || 'School'}</p>
            <p className="text-xs text-muted-foreground">Admin Portal</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id ? 'bg-red-50 text-red-600' : 'hover:bg-gray-50'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="w-10 h-10">
            <AvatarFallback className="bg-red-100 text-red-600">
              {user?.name?.charAt(0) || 'A'}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{user?.name}</p>
            <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
          </div>
        </div>
        <Button variant="outline" className="w-full" onClick={() => useAppStore.getState().logout()}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Desktop Sidebar */}
      {!isMobile && <Sidebar />}

      {/* Mobile Sidebar */}
      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header */}
        {isMobile && (
          <MobileHeader
            title="Admin Dashboard"
            onMenuClick={() => setSidebarOpen(true)}
          />
        )}

        {/* Desktop Header */}
        {!isMobile && (
          <header className="h-16 bg-white border-b flex items-center justify-between px-6">
            <h1 className="text-xl font-semibold">
              {sidebarItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="gap-2">
                <SchoolIcon className="w-4 h-4" />
                {CURRICULUM_OPTIONS.find((c) => c.value === currentSchool?.system)?.label}
              </Badge>
            </div>
          </header>
        )}

        {/* Content */}
        <main className={`flex-1 p-6 ${isMobile ? 'pt-20 pb-20' : ''}`}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Stats Grid */}
              <div className="grid md:grid-cols-4 gap-4">
                <StatCard
                  title="Total Teachers"
                  value={stats.teacherCount}
                  subtitle={`${pendingRequests.length} pending requests`}
                  icon={<GraduationCap className="w-6 h-6" />}
                  color={COLORS.blue}
                />
                <StatCard
                  title="Total Students"
                  value={stats.studentCount}
                  subtitle="Active enrolled"
                  icon={<BookOpen className="w-6 h-6" />}
                  color={COLORS.green}
                />
                <StatCard
                  title="Pending Requests"
                  value={stats.pendingCount}
                  subtitle="Teacher approvals"
                  icon={<Clock className="w-6 h-6" />}
                  color={COLORS.yellow}
                />
                <StatCard
                  title="School Status"
                  value={currentSchool?.suspended ? 'Suspended' : 'Active'}
                  subtitle={currentSchool?.code || 'No code'}
                  icon={<Shield className="w-6 h-6" />}
                  color={currentSchool?.suspended ? COLORS.red : COLORS.green}
                />
              </div>

              {/* Performance Distribution */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-blue-500" />
                      Student Performance Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformancePieChart data={performanceChartData} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Info className="w-5 h-5 text-purple-500" />
                      School Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-muted-foreground">School Name</p>
                        <p className="font-medium">{currentSchool?.name}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-muted-foreground">School Code</p>
                        <p className="font-medium">{currentSchool?.code}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="font-medium">{currentSchool?.phone}</p>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-muted-foreground">Status</p>
                        <Badge className={currentSchool?.suspended ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}>
                          {currentSchool?.suspended ? 'Suspended' : 'Active'}
                        </Badge>
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Curriculum System</Label>
                      <Select value={currentSchool?.system} onValueChange={handleCurriculumChange}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CURRICULUM_OPTIONS.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Change the curriculum system used by your school
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Pending Teacher Requests */}
              {pendingRequests.length > 0 && (
                <Card className="border-yellow-200">
                  <CardHeader className="bg-yellow-50">
                    <CardTitle className="flex items-center gap-2 text-yellow-800">
                      <Clock className="w-5 h-5" />
                      Pending Teacher Requests ({pendingRequests.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Subjects</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingRequests.map((request) => (
                          <TableRow key={request.id}>
                            <TableCell className="font-medium">{request.name}</TableCell>
                            <TableCell>{request.email}</TableCell>
                            <TableCell>{request.subjects.join(', ')}</TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600"
                                  onClick={() => {
                                    approveTeacherRequest(request.id);
                                    toast.success('Teacher approved');
                                  }}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600"
                                  onClick={() => {
                                    denyTeacherRequest(request.id);
                                    toast.success('Request denied');
                                  }}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Deny
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'teachers' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold">Teachers ({teachers.length})</h2>
                <Dialog open={showAddTeacher} onOpenChange={setShowAddTeacher}>
                  <DialogTrigger asChild>
                    <Button>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Teacher
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add New Teacher</DialogTitle>
                      <DialogDescription>Enter teacher details below</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label>Name *</Label>
                        <Input
                          value={newTeacher.name}
                          onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })}
                          placeholder="Full name"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email *</Label>
                        <Input
                          type="email"
                          value={newTeacher.email}
                          onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                          placeholder="teacher@school.com"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Subjects (comma-separated)</Label>
                        <Input
                          value={newTeacher.subjects}
                          onChange={(e) => setNewTeacher({ ...newTeacher, subjects: e.target.value })}
                          placeholder="Math, Science, English"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Qualification</Label>
                        <Input
                          value={newTeacher.qualification}
                          onChange={(e) => setNewTeacher({ ...newTeacher, qualification: e.target.value })}
                          placeholder="B.Ed, M.Ed, etc."
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setShowAddTeacher(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddTeacher}>Add Teacher</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Subjects</TableHead>
                        <TableHead>Qualification</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {teachers.map((teacher) => (
                        <TableRow key={teacher.id}>
                          <TableCell className="font-medium">{teacher.name}</TableCell>
                          <TableCell>{teacher.email}</TableCell>
                          <TableCell>{teacher.subjects.join(', ')}</TableCell>
                          <TableCell>{teacher.qualification || '-'}</TableCell>
                          <TableCell>
                            <Badge className="bg-green-100 text-green-600">Active</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Students ({students.length})</h2>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>ELIMU ID</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Performance</TableHead>
                        <TableHead>Risk Level</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => {
                        const performance = useAppStore.getState().getStudentPerformance(student.id);
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.elimuId}</TableCell>
                            <TableCell>{student.grade}</TableCell>
                            <TableCell>
                              {performance ? (
                                <PerformanceBadge level={performance.performanceLevel} />
                              ) : (
                                <Badge variant="outline">No Data</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              {performance ? (
                                <RiskBadge level={performance.riskLevel} />
                              ) : (
                                <Badge variant="outline">-</Badge>
                              )}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">School Analytics</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformancePieChart data={performanceChartData} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Summary Statistics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className={`p-4 ${COLORS.green.bg} rounded-lg border ${COLORS.green.border}`}>
                        <p className={`text-sm ${COLORS.green.text}`}>Excelling Students</p>
                        <p className="text-2xl font-bold">{classPerformance.excelling}</p>
                      </div>
                      <div className={`p-4 ${COLORS.blue.bg} rounded-lg border ${COLORS.blue.border}`}>
                        <p className={`text-sm ${COLORS.blue.text}`}>Average Students</p>
                        <p className="text-2xl font-bold">{classPerformance.average}</p>
                      </div>
                      <div className={`p-4 ${COLORS.yellow.bg} rounded-lg border ${COLORS.yellow.border}`}>
                        <p className={`text-sm ${COLORS.yellow.text}`}>Struggling Students</p>
                        <p className="text-2xl font-bold">{classPerformance.struggling}</p>
                      </div>
                      <div className={`p-4 ${COLORS.red.bg} rounded-lg border ${COLORS.red.border}`}>
                        <p className={`text-sm ${COLORS.red.text}`}>At-Risk Students</p>
                        <p className="text-2xl font-bold">{classPerformance.atRisk}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">School Settings</h2>

              <Card>
                <CardHeader>
                  <CardTitle>Danger Zone</CardTitle>
                  <CardDescription>These actions cannot be undone</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">Suspend School</p>
                      <p className="text-sm text-muted-foreground">Temporarily disable all access</p>
                    </div>
                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (currentSchool) {
                          suspendSchool(currentSchool.id);
                          toast.success('School suspended');
                        }
                      }}
                      disabled={currentSchool?.suspended}
                    >
                      Suspend
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};


// ============================================================================
// TEACHER DASHBOARD
// ============================================================================

const TeacherDashboard: React.FC = () => {
  const { isMobile } = useMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = useAppStore((state) => state.currentUser) as TeacherUser;
  const students = useAppStore((state) => state.getStudentsByTeacher(user?.id || ''));

  const markAttendance = useAppStore((state) => state.markAttendance);
  const enterMark = useAppStore((state) => state.enterMark);
  const getClassAttendance = useAppStore((state) => state.getClassAttendance);
  const getClassPerformance = useAppStore((state) => state.getClassPerformance);
  const getRiskStudents = useAppStore((state) => state.getRiskStudents);
  const addStudentsFromCSV = useAppStore((state) => state.addStudentsFromCSV);

  // Attendance state
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, AttendanceStatus>>({});

  // Marks entry state
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(user?.subjects?.[0] || '');
  const [examType, setExamType] = useState('cat1');
  const [score, setScore] = useState('');
  const [maxScore, setMaxScore] = useState('100');
  const [term, setTerm] = useState('Term 1 2025');

  // CSV upload state
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<Record<string, string>[]>([]);
  const [showCsvPreview, setShowCsvPreview] = useState(false);

  // Analytics
  const classPerformance = useMemo(() => getClassPerformance(user?.id || ''), [user?.id, students]);
  const riskStudents = useMemo(() => getRiskStudents(user?.id || ''), [user?.id, students]);

  const todayAttendance = useMemo(
    () => getClassAttendance(user?.id || '', attendanceDate),
    [user?.id, attendanceDate]
  );

  const performanceChartData = [
    { name: 'Excelling', value: classPerformance.excelling, color: COLORS.green.solid },
    { name: 'Average', value: classPerformance.average, color: COLORS.blue.solid },
    { name: 'Struggling', value: classPerformance.struggling, color: COLORS.yellow.solid },
    { name: 'At Risk', value: classPerformance.atRisk, color: COLORS.red.solid },
  ];

  // Initialize attendance records
  useEffect(() => {
    const records: Record<string, AttendanceStatus> = {};
    students.forEach((s) => {
      records[s.id] = 'present';
    });
    setAttendanceRecords(records);
  }, [students, attendanceDate]);

  const handleMarkAttendance = () => {
    Object.entries(attendanceRecords).forEach(([studentId, status]) => {
      const student = students.find((s) => s.id === studentId);
      if (student) {
        markAttendance({
          studentId,
          studentElimuId: student.elimuId,
          date: attendanceDate,
          status,
          markedBy: user.id,
        });
      }
    });
    toast.success(`Attendance marked for ${attendanceDate}`);
  };

  const handleEnterMark = () => {
    if (!selectedStudent || !score) {
      toast.error('Please select a student and enter a score');
      return;
    }
    const student = students.find((s) => s.id === selectedStudent);
    if (student) {
      enterMark({
        studentId: selectedStudent,
        studentElimuId: student.elimuId,
        subject: selectedSubject,
        examType,
        score: parseInt(score),
        maxScore: parseInt(maxScore),
        teacherId: user.id,
        term,
      });
      toast.success('Mark entered successfully');
      setScore('');
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCsvFile(file);
    Papa.parse(file, {
      header: true,
      preview: 5,
      complete: (results) => {
        setCsvPreview(results.data as Record<string, string>[]);
        setShowCsvPreview(true);
      },
    });
  };

  const processCsvUpload = () => {
    if (!csvFile) return;

    Papa.parse(csvFile, {
      header: true,
      complete: (results) => {
        const rows = results.data as Array<{ Name?: string; Grade?: string; ParentEmail?: string }>;
        const validRows = rows
          .filter((r) => r.Name && r.Grade)
          .map((r) => ({
            Name: r.Name || '',
            Grade: r.Grade || '',
            ParentEmail: r.ParentEmail,
          }));

        addStudentsFromCSV(validRows, user.schoolCode, user.id);
        toast.success(`${validRows.length} students added from CSV`);
        setCsvFile(null);
        setCsvPreview([]);
        setShowCsvPreview(false);
      },
    });
  };

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'attendance', label: 'Attendance', icon: <Calendar className="w-5 h-5" /> },
    { id: 'marks', label: 'Enter Marks', icon: <Calculator className="w-5 h-5" /> },
    { id: 'students', label: 'Students', icon: <Users className="w-5 h-5" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-white border-r h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-700 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.name}</p>
            <p className="text-xs text-muted-foreground">Teacher Portal</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id ? 'bg-blue-50 text-blue-600' : 'hover:bg-gray-50'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t">
        <Button variant="outline" className="w-full" onClick={() => useAppStore.getState().logout()}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {!isMobile && <Sidebar />}

      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex-1 flex flex-col">
        {isMobile && <MobileHeader title="Teacher Dashboard" onMenuClick={() => setSidebarOpen(true)} />}

        {!isMobile && (
          <header className="h-16 bg-white border-b flex items-center justify-between px-6">
            <h1 className="text-xl font-semibold">
              {sidebarItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="gap-2">
                <BookOpen className="w-4 h-4" />
                {students.length} Students
              </Badge>
            </div>
          </header>
        )}

        <main className={`flex-1 p-6 ${isMobile ? 'pt-20 pb-20' : ''}`}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Quick Stats */}
              <div className="grid md:grid-cols-4 gap-4">
                <StatCard
                  title="My Students"
                  value={students.length}
                  subtitle="Total enrolled"
                  icon={<Users className="w-6 h-6" />}
                  color={COLORS.blue}
                />
                <StatCard
                  title="Today's Attendance"
                  value={`${todayAttendance.present}/${todayAttendance.total}`}
                  subtitle={`${Math.round((todayAttendance.present / (todayAttendance.total || 1)) * 100)}% present`}
                  icon={<UserCheck className="w-6 h-6" />}
                  color={COLORS.green}
                />
                <StatCard
                  title="At-Risk Students"
                  value={riskStudents.length}
                  subtitle="Need attention"
                  icon={<AlertTriangle className="w-6 h-6" />}
                  color={riskStudents.length > 0 ? COLORS.red : COLORS.green}
                />
                <StatCard
                  title="Subjects"
                  value={user?.subjects?.length || 0}
                  subtitle={user?.subjects?.join(', ')}
                  icon={<BookMarked className="w-6 h-6" />}
                  color={COLORS.purple}
                />
              </div>

              {/* Performance Chart */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-blue-500" />
                      Class Performance Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformancePieChart data={performanceChartData} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-red-500" />
                      At-Risk Students
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {riskStudents.length > 0 ? (
                      <div className="space-y-3">
                        {riskStudents.slice(0, 5).map((student) => (
                          <div
                            key={student.id}
                            className="flex items-center justify-between p-3 bg-red-50 rounded-lg border border-red-200"
                          >
                            <div>
                              <p className="font-medium">{student.studentElimuId}</p>
                              <p className="text-sm text-muted-foreground">
                                {student.riskFactors.join(', ')}
                              </p>
                            </div>
                            <RiskBadge level={student.riskLevel} />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground">
                        <CheckCircle className="w-12 h-12 mx-auto mb-3 text-green-500" />
                        <p>No at-risk students!</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Quick Actions */}
              <div className="grid md:grid-cols-3 gap-4">
                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setActiveTab('attendance')}
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Calendar className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Mark Attendance</p>
                      <p className="text-sm text-muted-foreground">Record daily attendance</p>
                    </div>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setActiveTab('marks')}
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Calculator className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Enter Marks</p>
                      <p className="text-sm text-muted-foreground">Record student scores</p>
                    </div>
                  </CardContent>
                </Card>

                <Card
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setActiveTab('students')}
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <UserPlus className="w-6 h-6 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold">Add Students</p>
                      <p className="text-sm text-muted-foreground">Upload CSV or add manually</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-green-500" />
                    Mark Attendance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-4">
                    <div className="space-y-2">
                      <Label>Date</Label>
                      <Input
                        type="date"
                        value={attendanceDate}
                        onChange={(e) => setAttendanceDate(e.target.value)}
                      />
                    </div>
                    <div className="flex-1" />
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">Summary</p>
                      <div className="flex gap-4 mt-1">
                        <span className="text-green-600 font-medium">
                          Present: {todayAttendance.present}
                        </span>
                        <span className="text-red-600 font-medium">
                          Absent: {todayAttendance.absent}
                        </span>
                        <span className="text-yellow-600 font-medium">
                          Late: {todayAttendance.late}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>ELIMU ID</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell>{student.elimuId}</TableCell>
                          <TableCell>{student.grade}</TableCell>
                          <TableCell>
                            <RadioGroup
                              value={attendanceRecords[student.id] || 'present'}
                              onValueChange={(v) =>
                                setAttendanceRecords({
                                  ...attendanceRecords,
                                  [student.id]: v as AttendanceStatus,
                                })
                              }
                              className="flex gap-4"
                            >
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="present" id={`p-${student.id}`} />
                                <Label htmlFor={`p-${student.id}`} className="text-green-600">Present</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="absent" id={`a-${student.id}`} />
                                <Label htmlFor={`a-${student.id}`} className="text-red-600">Absent</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="late" id={`l-${student.id}`} />
                                <Label htmlFor={`l-${student.id}`} className="text-yellow-600">Late</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <RadioGroupItem value="excused" id={`e-${student.id}`} />
                                <Label htmlFor={`e-${student.id}`} className="text-blue-600">Excused</Label>
                              </div>
                            </RadioGroup>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <Button onClick={handleMarkAttendance} className="w-full">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Save Attendance
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'marks' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-blue-500" />
                    Enter Marks
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Student *</Label>
                      <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                        <SelectContent>
                          {students.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name} ({s.elimuId})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Subject *</Label>
                      <Select value={selectedSubject} onValueChange={setSelectedSubject}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {user?.subjects?.map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Exam Type *</Label>
                      <Select value={examType} onValueChange={setExamType}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="cat1">CAT 1</SelectItem>
                          <SelectItem value="cat2">CAT 2</SelectItem>
                          <SelectItem value="midterm">Midterm</SelectItem>
                          <SelectItem value="final">Final</SelectItem>
                          <SelectItem value="assignment">Assignment</SelectItem>
                          <SelectItem value="quiz">Quiz</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Score *</Label>
                      <Input
                        type="number"
                        value={score}
                        onChange={(e) => setScore(e.target.value)}
                        placeholder="0-100"
                        min="0"
                        max={maxScore}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Max Score</Label>
                      <Input
                        type="number"
                        value={maxScore}
                        onChange={(e) => setMaxScore(e.target.value)}
                        placeholder="100"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Term</Label>
                      <Select value={term} onValueChange={setTerm}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Term 1 2025">Term 1 2025</SelectItem>
                          <SelectItem value="Term 2 2025">Term 2 2025</SelectItem>
                          <SelectItem value="Term 3 2025">Term 3 2025</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button onClick={handleEnterMark} className="w-full">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Enter Mark
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Marks */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Marks</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Exam</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Grade</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {useAppStore
                        .getState()
                        .markRecords.filter((m) => m.teacherId === user?.id)
                        .slice(0, 10)
                        .map((mark) => {
                          const student = students.find((s) => s.id === mark.studentId);
                          return (
                            <TableRow key={mark.id}>
                              <TableCell>{student?.name || mark.studentElimuId}</TableCell>
                              <TableCell>{mark.subject}</TableCell>
                              <TableCell className="capitalize">{mark.examType}</TableCell>
                              <TableCell>
                                {mark.score}/{mark.maxScore}
                              </TableCell>
                              <TableCell>
                                <GradeBadge grade={mark.grade} />
                              </TableCell>
                            </TableRow>
                          );
                        })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-6">
              {/* CSV Upload */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="w-5 h-5 text-purple-500" />
                    Bulk Upload Students (CSV)
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="border-2 border-dashed rounded-lg p-8 text-center">
                    <FileSpreadsheet className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <p className="text-muted-foreground mb-4">
                      Upload a CSV file with columns: Name, Grade, ParentEmail (optional)
                    </p>
                    <Input type="file" accept=".csv" onChange={handleCsvUpload} className="max-w-sm mx-auto" />
                  </div>

                  {showCsvPreview && csvPreview.length > 0 && (
                    <div className="space-y-4">
                      <p className="font-medium">Preview:</p>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            {Object.keys(csvPreview[0]).map((key) => (
                              <TableHead key={key}>{key}</TableHead>
                            ))}
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {csvPreview.map((row, i) => (
                            <TableRow key={i}>
                              {Object.values(row).map((val, j) => (
                                <TableCell key={j}>{val}</TableCell>
                              ))}
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setShowCsvPreview(false)} className="flex-1">
                          Cancel
                        </Button>
                        <Button onClick={processCsvUpload} className="flex-1">
                          <Upload className="w-4 h-4 mr-2" />
                          Upload {csvPreview.length}+ Students
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Student List */}
              <Card>
                <CardHeader>
                  <CardTitle>My Students ({students.length})</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>ELIMU ID</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Performance</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Risk</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => {
                        const performance = useAppStore.getState().getStudentPerformance(student.id);
                        const attendance = useAppStore.getState().getAttendanceStats(student.id);
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.elimuId}</TableCell>
                            <TableCell>{student.grade}</TableCell>
                            <TableCell>
                              {performance ? (
                                <div className="flex items-center gap-2">
                                  <PerformanceBadge level={performance.performanceLevel} />
                                  <span className="text-sm text-muted-foreground">
                                    {performance.overallAverage}%
                                  </span>
                                </div>
                              ) : (
                                <Badge variant="outline">No Data</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <AttendanceBadge rate={attendance.rate} />
                            </TableCell>
                            <TableCell>
                              {performance ? <RiskBadge level={performance.riskLevel} /> : <Badge variant="outline">-</Badge>}
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Class Analytics</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformancePieChart data={performanceChartData} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Performance Summary</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-4">
                      <div className={`p-4 ${COLORS.green.bg} rounded-lg`}>
                        <p className={`text-sm ${COLORS.green.text}`}>Excelling</p>
                        <p className="text-2xl font-bold">{classPerformance.excelling}</p>
                      </div>
                      <div className={`p-4 ${COLORS.blue.bg} rounded-lg`}>
                        <p className={`text-sm ${COLORS.blue.text}`}>Average</p>
                        <p className="text-2xl font-bold">{classPerformance.average}</p>
                      </div>
                      <div className={`p-4 ${COLORS.yellow.bg} rounded-lg`}>
                        <p className={`text-sm ${COLORS.yellow.text}`}>Struggling</p>
                        <p className="text-2xl font-bold">{classPerformance.struggling}</p>
                      </div>
                      <div className={`p-4 ${COLORS.red.bg} rounded-lg`}>
                        <p className={`text-sm ${COLORS.red.text}`}>At Risk</p>
                        <p className="text-2xl font-bold">{classPerformance.atRisk}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Individual Student Performance */}
              <Card>
                <CardHeader>
                  <CardTitle>Individual Student Performance</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student</TableHead>
                        <TableHead>Overall Average</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Attendance</TableHead>
                        <TableHead>Performance</TableHead>
                        <TableHead>Risk</TableHead>
                        <TableHead>Trend</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => {
                        const performance = useAppStore.getState().getStudentPerformance(student.id);
                        return performance ? (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{performance.overallAverage}%</TableCell>
                            <TableCell>
                              <GradeBadge grade={performance.grade} />
                            </TableCell>
                            <TableCell>
                              <AttendanceBadge rate={performance.attendanceRate} />
                            </TableCell>
                            <TableCell>
                              <PerformanceBadge level={performance.performanceLevel} />
                            </TableCell>
                            <TableCell>
                              <RiskBadge level={performance.riskLevel} />
                            </TableCell>
                            <TableCell>
                              {performance.trend === 'improving' && (
                                <span className="text-green-600 flex items-center gap-1">
                                  <TrendingUp className="w-4 h-4" /> Improving
                                </span>
                              )}
                              {performance.trend === 'declining' && (
                                <span className="text-red-600 flex items-center gap-1">
                                  <TrendingDown className="w-4 h-4" /> Declining
                                </span>
                              )}
                              {performance.trend === 'stable' && (
                                <span className="text-gray-600 flex items-center gap-1">
                                  <Minus className="w-4 h-4" /> Stable
                                </span>
                              )}
                            </TableCell>
                          </TableRow>
                        ) : null;
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};


// ============================================================================
// PARENT DASHBOARD
// ============================================================================

const ParentDashboard: React.FC = () => {
  const { isMobile } = useMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedChild, setSelectedChild] = useState<string>('');

  const user = useAppStore((state) => state.currentUser) as ParentUser;
  const children = useAppStore((state) => state.getParentChildren(user?.id || ''));
  const notifications = useAppStore((state) => state.getParentNotifications(user?.id || ''));
  const unreadCount = useAppStore((state) => state.getUnreadNotificationsCount(user?.id || ''));
  const markNotificationRead = useAppStore((state) => state.markNotificationRead);
  const curriculumTips = useAppStore((state) => state.curriculumTips);

  // Set first child as selected by default
  useEffect(() => {
    if (children.length > 0 && !selectedChild) {
      setSelectedChild(children[0].id);
    }
  }, [children, selectedChild]);

  const selectedChildData = children.find((c) => c.id === selectedChild);
  const selectedChildPerformance = selectedChildData
    ? useAppStore.getState().getStudentPerformance(selectedChildData.id)
    : null;
  const selectedChildAttendance = selectedChildData
    ? useAppStore.getState().getAttendanceStats(selectedChildData.id)
    : null;
  const selectedChildMarks = selectedChildData
    ? useAppStore.getState().getStudentMarks(selectedChildData.id)
    : [];

  const school = selectedChildData
    ? useAppStore.getState().getSchoolByCode(selectedChildData.schoolCode)
    : null;

  // Get curriculum-specific tips
  const relevantTips = useMemo(() => {
    if (!school) return [];
    return curriculumTips.filter((t) => t.curriculum === school.system).slice(0, 3);
  }, [school, curriculumTips]);

  // Prepare chart data
  const subjectScoresData = selectedChildPerformance
    ? Object.entries(selectedChildPerformance.subjectScores).map(([subject, score]) => ({
        subject,
        score,
        fullMark: 100,
      }))
    : [];

  const marksHistoryData = selectedChildMarks
    .slice(0, 10)
    .map((m) => ({
      date: m.date,
      score: m.percentage,
    }))
    .reverse();

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'children', label: 'My Children', icon: <Users className="w-5 h-5" /> },
    { id: 'attendance', label: 'Attendance', icon: <Calendar className="w-5 h-5" /> },
    { id: 'performance', label: 'Performance', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'tips', label: 'Tips & Guidance', icon: <Lightbulb className="w-5 h-5" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="w-5 h-5" />, badge: unreadCount },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-white border-r h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-500 to-yellow-700 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.name}</p>
            <p className="text-xs text-muted-foreground">Parent Portal</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id ? 'bg-yellow-50 text-yellow-600' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </div>
              {item.badge ? (
                <Badge className="bg-red-500 text-white">{item.badge}</Badge>
              ) : null}
            </button>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t">
        <Button variant="outline" className="w-full" onClick={() => useAppStore.getState().logout()}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {!isMobile && <Sidebar />}

      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex-1 flex flex-col">
        {isMobile && <MobileHeader title="Parent Dashboard" onMenuClick={() => setSidebarOpen(true)} />}

        {!isMobile && (
          <header className="h-16 bg-white border-b flex items-center justify-between px-6">
            <h1 className="text-xl font-semibold">
              {sidebarItems.find((i) => i.id === activeTab)?.label}
            </h1>
            {children.length > 0 && (
              <Select value={selectedChild} onValueChange={setSelectedChild}>
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select child" />
                </SelectTrigger>
                <SelectContent>
                  {children.map((child) => (
                    <SelectItem key={child.id} value={child.id}>
                      {child.name} ({child.elimuId})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </header>
        )}

        <main className={`flex-1 p-6 ${isMobile ? 'pt-20 pb-20' : ''}`}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome & Tips */}
              <Card className="bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <Sparkles className="w-6 h-6 text-yellow-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg mb-2">Welcome, {user?.name}!</h3>
                      <p className="text-muted-foreground">
                        Track your child's progress, view attendance reports, and get personalized tips
                        to support their education journey.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              {selectedChildData && selectedChildPerformance && (
                <div className="grid md:grid-cols-4 gap-4">
                  <StatCard
                    title="Overall Average"
                    value={`${selectedChildPerformance.overallAverage}%`}
                    subtitle={`Grade: ${selectedChildPerformance.grade}`}
                    icon={<Award className="w-6 h-6" />}
                    color={getPerformanceColor(selectedChildPerformance.performanceLevel)}
                  />
                  <StatCard
                    title="Attendance Rate"
                    value={`${selectedChildPerformance.attendanceRate}%`}
                    subtitle="This term"
                    icon={<UserCheck className="w-6 h-6" />}
                    color={getAttendanceColor(selectedChildPerformance.attendanceRate)}
                  />
                  <StatCard
                    title="Performance Level"
                    value={selectedChildPerformance.performanceLevel}
                    subtitle={`Rank: ${selectedChildPerformance.rank} of ${selectedChildPerformance.totalStudents}`}
                    icon={<Target className="w-6 h-6" />}
                    color={getPerformanceColor(selectedChildPerformance.performanceLevel)}
                  />
                  <StatCard
                    title="Risk Level"
                    value={selectedChildPerformance.riskLevel}
                    subtitle={selectedChildPerformance.riskFactors.join(', ') || 'No risk factors'}
                    icon={<AlertTriangle className="w-6 h-6" />}
                    color={getRiskColor(selectedChildPerformance.riskLevel)}
                  />
                </div>
              )}

              {/* Recent Notifications */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Bell className="w-5 h-5 text-red-500" />
                      Recent Alerts
                      {unreadCount > 0 && (
                        <Badge className="bg-red-500 text-white">{unreadCount} new</Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {notifications.slice(0, 5).map((notif) => (
                      <div
                        key={notif.id}
                        className={`p-3 rounded-lg border ${
                          notif.read ? 'bg-gray-50' : 'bg-blue-50 border-blue-200'
                        }`}
                        onClick={() => !notif.read && markNotificationRead(notif.id)}
                      >
                        <div className="flex items-start gap-3">
                          {notif.type === 'attendance' && <Calendar className="w-5 h-5 text-green-500" />}
                          {notif.type === 'performance' && <TrendingUp className="w-5 h-5 text-blue-500" />}
                          {notif.type === 'alert' && <AlertCircle className="w-5 h-5 text-red-500" />}
                          {notif.type === 'tip' && <Lightbulb className="w-5 h-5 text-yellow-500" />}
                          <div className="flex-1">
                            <p className="font-medium text-sm">{notif.title}</p>
                            <p className="text-sm text-muted-foreground">{notif.message}</p>
                          </div>
                          {!notif.read && <div className="w-2 h-2 bg-blue-500 rounded-full" />}
                        </div>
                      </div>
                    ))}
                    {notifications.length === 0 && (
                      <p className="text-center text-muted-foreground py-4">No notifications yet</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="w-5 h-5 text-yellow-500" />
                      Tips for You
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {relevantTips.map((tip) => (
                      <div key={tip.id} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="font-medium text-sm text-yellow-800">{tip.title}</p>
                        <p className="text-sm text-yellow-700 mt-1">{tip.content}</p>
                      </div>
                    ))}
                    {relevantTips.length === 0 && (
                      <div className="p-4 bg-gray-50 rounded-lg text-center">
                        <Lightbulb className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                        <p className="text-muted-foreground">Tips will appear here</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'children' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">My Children</h2>

              <div className="grid md:grid-cols-2 gap-6">
                {children.map((child) => {
                  const performance = useAppStore.getState().getStudentPerformance(child.id);
                  const attendance = useAppStore.getState().getAttendanceStats(child.id);

                  return (
                    <Card
                      key={child.id}
                      className={`cursor-pointer transition-shadow hover:shadow-lg ${
                        selectedChild === child.id ? 'ring-2 ring-yellow-400' : ''
                      }`}
                      onClick={() => setSelectedChild(child.id)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-4">
                            <Avatar className="w-16 h-16">
                              <AvatarFallback className="bg-yellow-100 text-yellow-600 text-xl">
                                {child.name.charAt(0)}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-semibold text-lg">{child.name}</h3>
                              <p className="text-sm text-muted-foreground">{child.elimuId}</p>
                              <p className="text-sm text-muted-foreground">{child.grade}</p>
                            </div>
                          </div>
                          {performance && <PerformanceBadge level={performance.performanceLevel} />}
                        </div>

                        {performance && (
                          <div className="grid grid-cols-3 gap-4 mt-6">
                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                              <p className="text-2xl font-bold">{performance.overallAverage}%</p>
                              <p className="text-xs text-muted-foreground">Average</p>
                            </div>
                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                              <p className="text-2xl font-bold">{attendance.rate}%</p>
                              <p className="text-xs text-muted-foreground">Attendance</p>
                            </div>
                            <div className="text-center p-3 bg-gray-50 rounded-lg">
                              <p className="text-2xl font-bold">{performance.grade}</p>
                              <p className="text-xs text-muted-foreground">Grade</p>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'attendance' && selectedChildData && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Attendance Report - {selectedChildData.name}</h2>

              <div className="grid md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Present Days</p>
                    <p className="text-4xl font-bold text-green-600">{selectedChildAttendance?.present || 0}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Absent Days</p>
                    <p className="text-4xl font-bold text-red-600">{selectedChildAttendance?.absent || 0}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Attendance Rate</p>
                    <p className="text-4xl font-bold text-blue-600">{selectedChildAttendance?.rate || 0}%</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Attendance</CardTitle>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Subject</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {useAppStore
                        .getState()
                        .getStudentAttendance(selectedChildData.id)
                        .slice(0, 10)
                        .map((record) => (
                          <TableRow key={record.id}>
                            <TableCell>{record.date}</TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  record.status === 'present'
                                    ? 'bg-green-100 text-green-600'
                                    : record.status === 'absent'
                                    ? 'bg-red-100 text-red-600'
                                    : record.status === 'late'
                                    ? 'bg-yellow-100 text-yellow-600'
                                    : 'bg-blue-100 text-blue-600'
                                }
                              >
                                {record.status}
                              </Badge>
                            </TableCell>
                            <TableCell>{record.subject || '-'}</TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'performance' && selectedChildData && selectedChildPerformance && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Performance Report - {selectedChildData.name}</h2>

              {/* Performance Summary */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className={`p-6 rounded-xl ${getPerformanceColor(selectedChildPerformance.performanceLevel).bg} border ${getPerformanceColor(selectedChildPerformance.performanceLevel).border}`}>
                  <p className={`text-sm ${getPerformanceColor(selectedChildPerformance.performanceLevel).text}`}>Overall Average</p>
                  <p className="text-3xl font-bold mt-2">{selectedChildPerformance.overallAverage}%</p>
                </div>
                <div className={`p-6 rounded-xl ${getGradeColor(selectedChildPerformance.grade).bg} border ${getGradeColor(selectedChildPerformance.grade).border}`}>
                  <p className={`text-sm ${getGradeColor(selectedChildPerformance.grade).text}`}>Grade</p>
                  <p className="text-3xl font-bold mt-2">{selectedChildPerformance.grade}</p>
                </div>
                <div className="p-6 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="text-sm text-blue-600">Class Rank</p>
                  <p className="text-3xl font-bold mt-2">
                    {selectedChildPerformance.rank} <span className="text-lg text-muted-foreground">/ {selectedChildPerformance.totalStudents}</span>
                  </p>
                </div>
                <div className={`p-6 rounded-xl ${getRiskColor(selectedChildPerformance.riskLevel).bg} border ${getRiskColor(selectedChildPerformance.riskLevel).border}`}>
                  <p className={`text-sm ${getRiskColor(selectedChildPerformance.riskLevel).text}`}>Risk Level</p>
                  <p className="text-3xl font-bold mt-2 capitalize">{selectedChildPerformance.riskLevel}</p>
                </div>
              </div>

              {/* Charts */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Subject Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {subjectScoresData.length > 0 ? (
                      <SubjectRadarChart data={subjectScoresData} />
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No subject data available</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Score History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {marksHistoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={marksHistoryData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="score"
                            stroke={CHART_COLORS.primary}
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No score history available</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Subject Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Subject Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Average Score</TableHead>
                        <TableHead>Performance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(selectedChildPerformance.subjectScores).map(([subject, score]) => (
                        <TableRow key={subject}>
                          <TableCell className="font-medium">{subject}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Progress value={score} className="w-24" />
                              <span>{score}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                score >= 75
                                  ? 'bg-green-100 text-green-600'
                                  : score >= 60
                                  ? 'bg-blue-100 text-blue-600'
                                  : score >= 45
                                  ? 'bg-yellow-100 text-yellow-600'
                                  : 'bg-red-100 text-red-600'
                              }
                            >
                              {score >= 75 ? 'Excelling' : score >= 60 ? 'Average' : score >= 45 ? 'Struggling' : 'At Risk'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'tips' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Parenting Tips & Guidance</h2>

              <div className="grid gap-6">
                {relevantTips.map((tip) => (
                  <Card key={tip.id} className="border-yellow-200">
                    <CardHeader className="bg-yellow-50">
                      <CardTitle className="flex items-center gap-2 text-yellow-800">
                        <Lightbulb className="w-5 h-5" />
                        {tip.title}
                      </CardTitle>
                      <CardDescription className="text-yellow-700">
                        {CURRICULUM_OPTIONS.find((c) => c.value === tip.curriculum)?.label} • {tip.category}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <p>{tip.content}</p>
                    </CardContent>
                  </Card>
                ))}

                {EDUCATION_TIPS.map((tip, index) => (
                  <Card key={index}>
                    <CardContent className="p-6 flex items-start gap-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <Info className="w-5 h-5 text-blue-600" />
                      </div>
                      <p className="text-muted-foreground">{tip}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Notifications</h2>

              <div className="space-y-3">
                {notifications.map((notif) => (
                  <Card
                    key={notif.id}
                    className={`${notif.read ? '' : 'border-blue-300 bg-blue-50'}`}
                    onClick={() => !notif.read && markNotificationRead(notif.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        <div
                          className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            notif.type === 'attendance'
                              ? 'bg-green-100'
                              : notif.type === 'performance'
                              ? 'bg-blue-100'
                              : notif.type === 'alert'
                              ? 'bg-red-100'
                              : 'bg-yellow-100'
                          }`}
                        >
                          {notif.type === 'attendance' && <Calendar className="w-5 h-5 text-green-600" />}
                          {notif.type === 'performance' && <TrendingUp className="w-5 h-5 text-blue-600" />}
                          {notif.type === 'alert' && <AlertCircle className="w-5 h-5 text-red-600" />}
                          {notif.type === 'tip' && <Lightbulb className="w-5 h-5 text-yellow-600" />}
                          {notif.type === 'curriculum' && <BookOpen className="w-5 h-5 text-purple-600" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{notif.title}</p>
                            {!notif.read && <Badge className="bg-blue-500 text-white">New</Badge>}
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{notif.message}</p>
                          {notif.actionRequired && (
                            <Button size="sm" className="mt-3">
                              {notif.actionText || 'Take Action'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {notifications.length === 0 && (
                  <div className="text-center py-12">
                    <Bell className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p className="text-muted-foreground">No notifications yet</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};


// ============================================================================
// STUDENT DASHBOARD
// ============================================================================

const StudentDashboard: React.FC = () => {
  const { isMobile } = useMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = useAppStore((state) => state.currentUser) as StudentUser;
  const studentSchool = useAppStore((state) => state.getSchoolByCode(user?.schoolCode || ''));
  const performance = useAppStore((state) => state.getStudentPerformance(user?.id || ''));
  const attendance = useAppStore((state) => state.getAttendanceStats(user?.id || ''));
  const marks = useAppStore((state) => state.getStudentMarks(user?.id || ''));

  const subjectScoresData = performance
    ? Object.entries(performance.subjectScores).map(([subject, score]) => ({
        subject,
        score,
        fullMark: 100,
      }))
    : [];

  const marksHistoryData = marks
    .slice(0, 10)
    .map((m) => ({
      date: m.date,
      score: m.percentage,
      subject: m.subject,
    }))
    .reverse();

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'performance', label: 'My Performance', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'attendance', label: 'Attendance', icon: <Calendar className="w-5 h-5" /> },
    { id: 'marks', label: 'My Marks', icon: <Award className="w-5 h-5" /> },
    { id: 'materials', label: 'Materials', icon: <BookOpen className="w-5 h-5" /> },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-white border-r h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-lg flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">{user?.name}</p>
            <p className="text-xs text-muted-foreground">{user?.elimuId}</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id ? 'bg-emerald-50 text-emerald-600' : 'hover:bg-gray-50'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t">
        <Button variant="outline" className="w-full" onClick={() => useAppStore.getState().logout()}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {!isMobile && <Sidebar />}

      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex-1 flex flex-col">
        {isMobile && <MobileHeader title="Student Portal" onMenuClick={() => setSidebarOpen(true)} />}

        {!isMobile && (
          <header className="h-16 bg-white border-b flex items-center justify-between px-6">
            <h1 className="text-xl font-semibold">
              {sidebarItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <Badge variant="outline">{user?.grade}</Badge>
          </header>
        )}

        <main className={`flex-1 p-6 ${isMobile ? 'pt-20 pb-20' : ''}`}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Welcome Card */}
              <Card className="bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="w-16 h-16">
                      <AvatarFallback className="bg-emerald-100 text-emerald-600 text-xl">
                        {user?.name?.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h2 className="text-xl font-semibold">Welcome, {user?.name}!</h2>
                      <p className="text-muted-foreground">{user?.elimuId} • {user?.grade}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {studentSchool?.name}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              {performance && (
                <div className="grid md:grid-cols-4 gap-4">
                  <StatCard
                    title="Overall Average"
                    value={`${performance.overallAverage}%`}
                    subtitle={`Grade: ${performance.grade}`}
                    icon={<Award className="w-6 h-6" />}
                    color={getPerformanceColor(performance.performanceLevel)}
                  />
                  <StatCard
                    title="Class Rank"
                    value={`${performance.rank}`}
                    subtitle={`of ${performance.totalStudents} students`}
                    icon={<Target className="w-6 h-6" />}
                    color={COLORS.blue}
                  />
                  <StatCard
                    title="Attendance"
                    value={`${performance.attendanceRate}%`}
                    subtitle="This term"
                    icon={<UserCheck className="w-6 h-6" />}
                    color={getAttendanceColor(performance.attendanceRate)}
                  />
                  <StatCard
                    title="Trend"
                    value={performance.trend}
                    subtitle="Performance direction"
                    icon={performance.trend === 'improving' ? <TrendingUp className="w-6 h-6" /> : 
                         performance.trend === 'declining' ? <TrendingDown className="w-6 h-6" /> : 
                         <Minus className="w-6 h-6" />}
                    color={performance.trend === 'improving' ? COLORS.green : 
                          performance.trend === 'declining' ? COLORS.red : COLORS.gray}
                  />
                </div>
              )}

              {/* Recent Marks */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-emerald-500" />
                    Recent Marks
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Exam</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Grade</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {marks.slice(0, 5).map((mark) => (
                        <TableRow key={mark.id}>
                          <TableCell>{mark.subject}</TableCell>
                          <TableCell className="capitalize">{mark.examType}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={mark.percentage} className="w-20" />
                              {mark.percentage}%
                            </div>
                          </TableCell>
                          <TableCell>
                            <GradeBadge grade={mark.grade} />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'performance' && performance && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">My Performance</h2>

              <div className="grid md:grid-cols-4 gap-4">
                <div className={`p-6 rounded-xl ${getPerformanceColor(performance.performanceLevel).bg} border ${getPerformanceColor(performance.performanceLevel).border}`}>
                  <p className={`text-sm ${getPerformanceColor(performance.performanceLevel).text}`}>Performance Level</p>
                  <p className="text-2xl font-bold mt-2 capitalize">{performance.performanceLevel}</p>
                </div>
                <div className={`p-6 rounded-xl ${getGradeColor(performance.grade).bg} border ${getGradeColor(performance.grade).border}`}>
                  <p className={`text-sm ${getGradeColor(performance.grade).text}`}>Current Grade</p>
                  <p className="text-2xl font-bold mt-2">{performance.grade}</p>
                </div>
                <div className="p-6 rounded-xl bg-blue-50 border border-blue-200">
                  <p className="text-sm text-blue-600">Overall Average</p>
                  <p className="text-2xl font-bold mt-2">{performance.overallAverage}%</p>
                </div>
                <div className={`p-6 rounded-xl ${getRiskColor(performance.riskLevel).bg} border ${getRiskColor(performance.riskLevel).border}`}>
                  <p className={`text-sm ${getRiskColor(performance.riskLevel).text}`}>Risk Level</p>
                  <p className="text-2xl font-bold mt-2 capitalize">{performance.riskLevel}</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Subject Performance</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {subjectScoresData.length > 0 ? (
                      <SubjectRadarChart data={subjectScoresData} />
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No subject data available</p>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Score History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {marksHistoryData.length > 0 ? (
                      <ResponsiveContainer width="100%" height={250}>
                        <LineChart data={marksHistoryData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="score"
                            stroke={CHART_COLORS.success}
                            strokeWidth={2}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <p className="text-center text-muted-foreground py-8">No score history available</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Subject Breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle>Subject Breakdown</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Average Score</TableHead>
                        <TableHead>Performance</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(performance.subjectScores).map(([subject, score]) => (
                        <TableRow key={subject}>
                          <TableCell className="font-medium">{subject}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Progress value={score} className="w-24" />
                              <span>{score}%</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={
                                score >= 75
                                  ? 'bg-green-100 text-green-600'
                                  : score >= 60
                                  ? 'bg-blue-100 text-blue-600'
                                  : score >= 45
                                  ? 'bg-yellow-100 text-yellow-600'
                                  : 'bg-red-100 text-red-600'
                              }
                            >
                              {score >= 75 ? 'Excelling' : score >= 60 ? 'Average' : score >= 45 ? 'Struggling' : 'At Risk'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">My Attendance</h2>

              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Present Days</p>
                    <p className="text-4xl font-bold text-green-600">{attendance?.present || 0}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Absent Days</p>
                    <p className="text-4xl font-bold text-red-600">{attendance?.absent || 0}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Late Days</p>
                    <p className="text-4xl font-bold text-yellow-600">{attendance?.late || 0}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-sm text-muted-foreground mb-2">Attendance Rate</p>
                    <p className="text-4xl font-bold text-blue-600">{attendance?.rate || 0}%</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Attendance Records</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Date</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {useAppStore
                        .getState()
                        .getStudentAttendance(user?.id || '')
                        .slice(0, 20)
                        .map((record) => (
                          <TableRow key={record.id}>
                            <TableCell>{record.date}</TableCell>
                            <TableCell>
                              <Badge
                                className={
                                  record.status === 'present'
                                    ? 'bg-green-100 text-green-600'
                                    : record.status === 'absent'
                                    ? 'bg-red-100 text-red-600'
                                    : record.status === 'late'
                                    ? 'bg-yellow-100 text-yellow-600'
                                    : 'bg-blue-100 text-blue-600'
                                }
                              >
                                {record.status}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'marks' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">My Marks</h2>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subject</TableHead>
                        <TableHead>Exam Type</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Percentage</TableHead>
                        <TableHead>Grade</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {marks.map((mark) => (
                        <TableRow key={mark.id}>
                          <TableCell className="font-medium">{mark.subject}</TableCell>
                          <TableCell className="capitalize">{mark.examType}</TableCell>
                          <TableCell>
                            {mark.score}/{mark.maxScore}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={mark.percentage} className="w-20" />
                              {mark.percentage}%
                            </div>
                          </TableCell>
                          <TableCell>
                            <GradeBadge grade={mark.grade} />
                          </TableCell>
                          <TableCell>{mark.date}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'materials' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Learning Materials</h2>

              <div className="grid md:grid-cols-3 gap-6">
                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                      <BookOpen className="w-6 h-6 text-blue-600" />
                    </div>
                    <h3 className="font-semibold mb-2">Study Notes</h3>
                    <p className="text-sm text-muted-foreground">Access subject notes and revision materials</p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                      <FileText className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold mb-2">Past Papers</h3>
                    <p className="text-sm text-muted-foreground">Practice with previous exam papers</p>
                  </CardContent>
                </Card>

                <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                      <Sparkles className="w-6 h-6 text-emerald-600" />
                    </div>
                    <h3 className="font-semibold mb-2">AI Tutor</h3>
                    <p className="text-sm text-muted-foreground">Get help from our AI-powered tutor</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};


// ============================================================================
// SUPER ADMIN DASHBOARD
// ============================================================================

const SuperDashboard: React.FC = () => {
  const { isMobile } = useMobile();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const schools = useAppStore((state) => state.schools);
  const stats = useAppStore((state) => state.getSuperStats());

  const approveSchool = useAppStore((state) => state.approveSchool);
  const rejectSchool = useAppStore((state) => state.rejectSchool);
  const suspendSchool = useAppStore((state) => state.suspendSchool);
  const reactivateSchool = useAppStore((state) => state.reactivateSchool);
  const deleteSchool = useAppStore((state) => state.deleteSchool);

  const pendingSchools = schools.filter((s) => s.status === 'pending');

  const schoolStatusData = [
    { name: 'Pending', value: stats.pendingSchools, color: COLORS.yellow.solid },
    { name: 'Approved', value: stats.approvedSchools, color: COLORS.green.solid },
    { name: 'Suspended', value: stats.suspendedSchools, color: COLORS.red.solid },
  ];

  const sidebarItems = [
    { id: 'overview', label: 'Overview', icon: <Home className="w-5 h-5" /> },
    { id: 'schools', label: 'All Schools', icon: <SchoolIcon className="w-5 h-5" /> },
    { id: 'pending', label: 'Pending', icon: <Clock className="w-5 h-5" />, badge: pendingSchools.length },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-5 h-5" /> },
    { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
  ];

  const Sidebar = () => (
    <div className="w-64 bg-white border-r h-full flex flex-col">
      <div className="p-4 border-b">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-violet-700 rounded-lg flex items-center justify-center">
            <Crown className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="font-semibold text-sm">Super Admin</p>
            <p className="text-xs text-muted-foreground">Platform Control</p>
          </div>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <nav className="p-4 space-y-2">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-colors ${
                activeTab === item.id ? 'bg-violet-50 text-violet-600' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </div>
              {item.badge ? (
                <Badge className="bg-red-500 text-white">{item.badge}</Badge>
              ) : null}
            </button>
          ))}
        </nav>
      </ScrollArea>

      <div className="p-4 border-t">
        <Button variant="outline" className="w-full" onClick={() => useAppStore.getState().logout()}>
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {!isMobile && <Sidebar />}

      {isMobile && (
        <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <SheetContent side="left" className="p-0 w-64">
            <Sidebar />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex-1 flex flex-col">
        {isMobile && <MobileHeader title="Super Admin" onMenuClick={() => setSidebarOpen(true)} />}

        {!isMobile && (
          <header className="h-16 bg-white border-b flex items-center justify-between px-6">
            <h1 className="text-xl font-semibold">
              {sidebarItems.find((i) => i.id === activeTab)?.label}
            </h1>
            <Badge className="bg-violet-100 text-violet-600">Super Admin</Badge>
          </header>
        )}

        <main className={`flex-1 p-6 ${isMobile ? 'pt-20 pb-20' : ''}`}>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Platform Stats */}
              <div className="grid md:grid-cols-4 gap-4">
                <StatCard
                  title="Total Schools"
                  value={stats.totalSchools}
                  subtitle={`${stats.pendingSchools} pending approval`}
                  icon={<SchoolIcon className="w-6 h-6" />}
                  color={COLORS.purple}
                />
                <StatCard
                  title="Total Students"
                  value={stats.totalStudents}
                  subtitle="Across all schools"
                  icon={<BookOpen className="w-6 h-6" />}
                  color={COLORS.blue}
                />
                <StatCard
                  title="Total Teachers"
                  value={stats.totalTeachers}
                  subtitle="Active educators"
                  icon={<GraduationCap className="w-6 h-6" />}
                  color={COLORS.green}
                />
                <StatCard
                  title="Suspended"
                  value={stats.suspendedSchools}
                  subtitle="Require attention"
                  icon={<AlertTriangle className="w-6 h-6" />}
                  color={stats.suspendedSchools > 0 ? COLORS.red : COLORS.gray}
                />
              </div>

              {/* School Status Chart */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <PieChartIcon className="w-5 h-5 text-violet-500" />
                      School Status Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformancePieChart data={schoolStatusData} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Activity className="w-5 h-5 text-blue-500" />
                      Platform Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                        <p className="text-sm text-green-600">Active Schools</p>
                        <p className="text-2xl font-bold">{stats.approvedSchools}</p>
                      </div>
                      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-600">Pending Approval</p>
                        <p className="text-2xl font-bold">{stats.pendingSchools}</p>
                      </div>
                      <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                        <p className="text-sm text-red-600">Suspended</p>
                        <p className="text-2xl font-bold">{stats.suspendedSchools}</p>
                      </div>
                      <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-sm text-blue-600">Total Users</p>
                        <p className="text-2xl font-bold">{stats.totalStudents + stats.totalTeachers}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Pending Schools Alert */}
              {pendingSchools.length > 0 && (
                <Card className="border-yellow-200">
                  <CardHeader className="bg-yellow-50">
                    <CardTitle className="flex items-center gap-2 text-yellow-800">
                      <Clock className="w-5 h-5" />
                      Pending School Registrations ({pendingSchools.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-0">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>School Name</TableHead>
                          <TableHead>Address</TableHead>
                          <TableHead>Phone</TableHead>
                          <TableHead>Curriculum</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {pendingSchools.map((school) => (
                          <TableRow key={school.id}>
                            <TableCell className="font-medium">{school.requestedName}</TableCell>
                            <TableCell>{school.address}</TableCell>
                            <TableCell>{school.phone}</TableCell>
                            <TableCell>
                              {CURRICULUM_OPTIONS.find((c) => c.value === school.system)?.label}
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600"
                                  onClick={() => {
                                    approveSchool(school.id);
                                    toast.success(`${school.requestedName} approved`);
                                  }}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-red-600"
                                  onClick={() => {
                                    rejectSchool(school.id);
                                    toast.success('School rejected');
                                  }}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Reject
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {activeTab === 'schools' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">All Schools ({schools.length})</h2>

              <Card>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Curriculum</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {schools.map((school) => (
                        <TableRow key={school.id}>
                          <TableCell className="font-medium">{school.requestedName}</TableCell>
                          <TableCell>{school.code || '-'}</TableCell>
                          <TableCell>
                            {CURRICULUM_OPTIONS.find((c) => c.value === school.system)?.label}
                          </TableCell>
                          <TableCell>
                            {school.suspended ? (
                              <Badge className="bg-red-100 text-red-600">Suspended</Badge>
                            ) : school.status === 'approved' ? (
                              <Badge className="bg-green-100 text-green-600">Active</Badge>
                            ) : (
                              <Badge className="bg-yellow-100 text-yellow-600">Pending</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              {school.status === 'pending' && (
                                <>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-green-600"
                                    onClick={() => {
                                      approveSchool(school.id);
                                      toast.success('School approved');
                                    }}
                                  >
                                    <CheckCircle className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-red-600"
                                    onClick={() => {
                                      rejectSchool(school.id);
                                      toast.success('School rejected');
                                    }}
                                  >
                                    <XCircle className="w-4 h-4" />
                                  </Button>
                                </>
                              )}
                              {school.status === 'approved' && !school.suspended && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-yellow-600"
                                  onClick={() => {
                                    suspendSchool(school.id);
                                    toast.success('School suspended');
                                  }}
                                >
                                  <AlertTriangle className="w-4 h-4" />
                                </Button>
                              )}
                              {school.suspended && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-green-600"
                                  onClick={() => {
                                    reactivateSchool(school.id);
                                    toast.success('School reactivated');
                                  }}
                                >
                                  <CheckCircle className="w-4 h-4" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600"
                                onClick={() => {
                                  if (confirm('Are you sure you want to delete this school?')) {
                                    deleteSchool(school.id);
                                    toast.success('School deleted');
                                  }
                                }}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Pending Approvals ({pendingSchools.length})</h2>

              {pendingSchools.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
                    <p className="text-muted-foreground">No pending approvals!</p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {pendingSchools.map((school) => (
                    <Card key={school.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-lg">{school.requestedName}</h3>
                            <p className="text-sm text-muted-foreground">{school.address}</p>
                            <p className="text-sm text-muted-foreground">{school.phone}</p>
                            <Badge className="mt-2">
                              {CURRICULUM_OPTIONS.find((c) => c.value === school.system)?.label}
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => {
                                approveSchool(school.id);
                                toast.success(`${school.requestedName} approved`);
                              }}
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => {
                                rejectSchool(school.id);
                                toast.success('School rejected');
                              }}
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Platform Analytics</h2>

              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>School Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <PerformancePieChart data={schoolStatusData} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>User Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={250}>
                      <BarChart
                        data={[
                          { name: 'Students', count: stats.totalStudents },
                          { name: 'Teachers', count: stats.totalTeachers },
                        ]}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill={CHART_COLORS.primary} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Platform Settings</h2>

              <Card>
                <CardHeader>
                  <CardTitle>Bank Details</CardTitle>
                  <CardDescription>Configure payment receiving account</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Bank Name</Label>
                      <Input placeholder="Equity Bank" />
                    </div>
                    <div className="space-y-2">
                      <Label>Account Name</Label>
                      <Input placeholder="ShuleAI Schools" />
                    </div>
                    <div className="space-y-2">
                      <Label>Account Number</Label>
                      <Input placeholder="1234567890" />
                    </div>
                    <div className="space-y-2">
                      <Label>Branch</Label>
                      <Input placeholder="Head Office" />
                    </div>
                  </div>
                  <Button>Save Bank Details</Button>
                </CardContent>
              </Card>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'landing' | 'login' | 'register-school' | 'dashboard'>('landing');
  const { isAuthenticated, currentUser } = useAppStore();

  // Initialize default data on mount
  useEffect(() => {
    initializeDefaultData();
  }, []);

  // Redirect to dashboard if authenticated
  useEffect(() => {
    if (isAuthenticated && currentPage !== 'dashboard') {
      setCurrentPage('dashboard');
    }
  }, [isAuthenticated, currentPage]);

  const handleNavigate = (page: string) => {
    switch (page) {
      case 'landing':
        setCurrentPage('landing');
        break;
      case 'login':
        setCurrentPage('login');
        break;
      case 'register-school':
        setCurrentPage('register-school');
        break;
      case 'dashboard':
        setCurrentPage('dashboard');
        break;
    }
  };

  const handleLogin = () => {
    setCurrentPage('dashboard');
  };

  // Render appropriate dashboard based on user role
  const renderDashboard = () => {
    if (!currentUser) return null;

    switch (currentUser.role) {
      case 'admin':
        return <AdminDashboard />;
      case 'teacher':
        return <TeacherDashboard />;
      case 'parent':
        return <ParentDashboard />;
      case 'student':
        return <StudentDashboard />;
      case 'super':
        return <SuperDashboard />;
      default:
        return null;
    }
  };

  return (
    <>
      {currentPage === 'landing' && <LandingPage onNavigate={handleNavigate} />}
      {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} onLogin={handleLogin} />}
      {currentPage === 'register-school' && <SchoolRegistrationPage onNavigate={handleNavigate} />}
      {currentPage === 'dashboard' && renderDashboard()}
      <Toaster position="top-center" richColors />
    </>
  );
};

export default App;
