import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Brain, Search, FileText, HelpCircle } from "lucide-react";

export default function MinimalHome() {
  const [activeTab, setActiveTab] = useState("recommendations");

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                <Brain className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">StudyMind</h1>
                <p className="text-xs text-gray-500">AI Study Assistant</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome to your AI Study Assistant</h2>
          <p className="text-lg text-gray-600">Get personalized study recommendations, summarize complex texts, and test your knowledge with AI-generated quizzes.</p>
        </div>

        {/* Feature Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recommendations" className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              Topic Recommendations
            </TabsTrigger>
            <TabsTrigger value="summarization" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Text Summarization
            </TabsTrigger>
            <TabsTrigger value="quiz" className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4" />
              Quiz Generation
            </TabsTrigger>
          </TabsList>

          {/* Topic Recommendations Tab */}
          <TabsContent value="recommendations">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Get Study Topic Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Input placeholder="Subject Area (e.g., Machine Learning)" />
                    <select className="w-full p-2 border rounded">
                      <option>Intermediate</option>
                      <option>Beginner</option>
                      <option>Advanced</option>
                    </select>
                    <Button className="w-full">Generate Recommendations</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Text Summarization Tab */}
          <TabsContent value="summarization">
            <Card>
              <CardHeader>
                <CardTitle>Summarize Text</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Textarea placeholder="Paste your text here..." rows={8} />
                  <Button className="w-full">Generate Summary</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quiz Generation Tab */}
          <TabsContent value="quiz">
            <Card>
              <CardHeader>
                <CardTitle>Generate Quiz</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Input placeholder="Topic for quiz" />
                  <Button className="w-full">Generate Quiz</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}