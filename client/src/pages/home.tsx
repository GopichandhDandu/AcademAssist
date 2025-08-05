import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Brain, Search, FileText, HelpCircle, Settings, User, Lightbulb, Clock, Signal, Bookmark, Copy, Download, Trophy, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Form schemas
const studyTopicSchema = z.object({
  subject: z.string().min(1, "Subject is required"),
  level: z.enum(["beginner", "intermediate", "advanced", "graduate"]),
  focus: z.string().optional(),
});

const summarizationSchema = z.object({
  originalText: z.string().min(10, "Text must be at least 10 characters"),
  summaryLength: z.enum(["brief", "moderate", "detailed"]),
  summaryStyle: z.enum(["academic", "simple", "bullet"]),
});

const quizSchema = z.object({
  source: z.enum(["topic", "text"]),
  topic: z.string().optional(),
  content: z.string().optional(),
  questionCount: z.number().min(1).max(20),
  questionType: z.enum(["multiple-choice", "true-false", "short-answer", "mixed"]),
  difficulty: z.enum(["easy", "medium", "hard", "mixed"]),
});

export default function Home() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("recommendations");
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizCompleted, setQuizCompleted] = useState(false);

  // Forms
  const studyTopicForm = useForm<z.infer<typeof studyTopicSchema>>({
    resolver: zodResolver(studyTopicSchema),
    defaultValues: {
      subject: "",
      level: "intermediate",
      focus: "",
    },
  });

  const summarizationForm = useForm<z.infer<typeof summarizationSchema>>({
    resolver: zodResolver(summarizationSchema),
    defaultValues: {
      originalText: "",
      summaryLength: "moderate",
      summaryStyle: "simple",
    },
  });

  const quizForm = useForm<z.infer<typeof quizSchema>>({
    resolver: zodResolver(quizSchema),
    defaultValues: {
      source: "topic",
      topic: "",
      content: "",
      questionCount: 5,
      questionType: "multiple-choice",
      difficulty: "medium",
    },
  });

  // Mutations
  const generateTopicsMutation = useMutation({
    mutationFn: async (data: z.infer<typeof studyTopicSchema>) => {
      const response = await apiRequest("POST", "/api/study-topics", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Study topic recommendations generated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate study topics",
        variant: "destructive",
      });
    },
  });

  const generateSummaryMutation = useMutation({
    mutationFn: async (data: z.infer<typeof summarizationSchema>) => {
      const response = await apiRequest("POST", "/api/summaries", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Text summary generated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate summary",
        variant: "destructive",
      });
    },
  });

  const generateQuizMutation = useMutation({
    mutationFn: async (data: z.infer<typeof quizSchema>) => {
      const response = await apiRequest("POST", "/api/quizzes", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Quiz generated successfully!",
      });
      setCurrentQuestionIndex(0);
      setQuizAnswers({});
      setQuizCompleted(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to generate quiz",
        variant: "destructive",
      });
    },
  });

  // Helper functions
  const fillSampleSubject = (subject: string) => {
    studyTopicForm.setValue("subject", subject);
    setActiveTab("recommendations");
  };

  const fillSampleText = (type: string) => {
    const sampleTexts: Record<string, string> = {
      academic: "Machine learning algorithms have revolutionized the field of artificial intelligence by enabling computers to learn patterns from data without explicit programming. These algorithms work by analyzing large datasets to identify underlying patterns and relationships, which can then be used to make predictions or decisions on new, unseen data. The effectiveness of machine learning models depends heavily on the quality and quantity of training data, as well as the appropriate selection of algorithms for specific tasks. Neural networks, a subset of machine learning, have shown particular promise in areas such as image recognition, natural language processing, and predictive analytics.",
      news: "Scientists at a leading research university have developed a new renewable energy technology that could significantly reduce carbon emissions from industrial processes. The breakthrough involves a novel solar panel design that increases energy conversion efficiency by 30% compared to traditional photovoltaic cells. The research team spent five years developing the technology, which uses advanced materials and innovative manufacturing techniques. Initial tests show promising results, and the researchers plan to begin commercial trials next year. This development could play a crucial role in achieving global climate goals and transitioning to sustainable energy sources.",
      textbook: "Photosynthesis is the biological process by which plants, algae, and certain bacteria convert light energy, usually from the sun, into chemical energy stored in glucose molecules. This process occurs in two main stages: the light-dependent reactions (photosystem I and II) and the light-independent reactions (Calvin cycle). During the light-dependent reactions, chlorophyll and other pigments absorb light energy in the chloroplasts, specifically in the thylakoid membranes. This energy is used to split water molecules, releasing oxygen as a byproduct and generating ATP and NADPH. The Calvin cycle then uses these energy carriers along with carbon dioxide from the atmosphere to produce glucose through a series of enzymatic reactions."
    };

    summarizationForm.setValue("originalText", sampleTexts[type] || "");
    setActiveTab("summarization");
  };

  const handleQuizAnswer = (questionId: string, answer: string) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const navigateQuiz = (direction: 'next' | 'prev') => {
    const questions = generateQuizMutation.data?.questions || [];
    if (direction === 'next' && currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else if (direction === 'prev' && currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    } else if (direction === 'next' && currentQuestionIndex === questions.length - 1) {
      // Complete quiz
      setQuizCompleted(true);
    }
  };

  const calculateQuizScore = () => {
    const questions = generateQuizMutation.data?.questions || [];
    let correct = 0;
    questions.forEach((q: any) => {
      if (quizAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    return { correct, total: questions.length, percentage: Math.round((correct / questions.length) * 100) };
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setQuizAnswers({});
    setQuizCompleted(false);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
                <Brain className="text-white text-lg" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">StudyMind</h1>
                <p className="text-xs text-gray-500">AI Study Assistant</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <User className="h-4 w-4" />
              </Button>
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
            <TabsTrigger value="recommendations" className="flex items-center gap-2" data-testid="tab-recommendations">
              <Lightbulb className="h-4 w-4" />
              Topic Recommendations
            </TabsTrigger>
            <TabsTrigger value="summarization" className="flex items-center gap-2" data-testid="tab-summarization">
              <FileText className="h-4 w-4" />
              Text Summarization
            </TabsTrigger>
            <TabsTrigger value="quiz" className="flex items-center gap-2" data-testid="tab-quiz">
              <HelpCircle className="h-4 w-4" />
              Quiz Generation
            </TabsTrigger>
          </TabsList>

          {/* Topic Recommendations Tab */}
          <TabsContent value="recommendations">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Input Section */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Search className="h-5 w-5 text-primary" />
                      Get Study Topic Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...studyTopicForm}>
                      <form onSubmit={studyTopicForm.handleSubmit((data) => generateTopicsMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={studyTopicForm.control}
                          name="subject"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Subject Area</FormLabel>
                              <FormControl>
                                <Input
                                  placeholder="e.g., Machine Learning, World History, Organic Chemistry"
                                  {...field}
                                  data-testid="input-subject"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={studyTopicForm.control}
                          name="level"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Academic Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-level">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="beginner">Beginner</SelectItem>
                                  <SelectItem value="intermediate">Intermediate</SelectItem>
                                  <SelectItem value="advanced">Advanced</SelectItem>
                                  <SelectItem value="graduate">Graduate Level</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={studyTopicForm.control}
                          name="focus"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Study Focus (Optional)</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Any specific areas you want to focus on or avoid?"
                                  {...field}
                                  data-testid="textarea-focus"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <Button 
                          type="submit" 
                          className="w-full" 
                          disabled={generateTopicsMutation.isPending}
                          data-testid="button-generate-topics"
                        >
                          {generateTopicsMutation.isPending ? "Generating..." : "Generate Recommendations"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>

                {/* Example Topics */}
                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-6">
                    <h4 className="text-sm font-medium text-blue-900 mb-2 flex items-center gap-1">
                      <Lightbulb className="h-3 w-3" />
                      Example Subjects
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {["Data Structures and Algorithms", "Renaissance Art", "Quantum Physics", "Molecular Biology"].map((subject) => (
                        <Badge
                          key={subject}
                          variant="secondary"
                          className="cursor-pointer bg-blue-100 text-blue-800 hover:bg-blue-200"
                          onClick={() => fillSampleSubject(subject)}
                          data-testid={`badge-${subject.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          {subject}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Results Section */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-secondary" />
                      Recommended Study Topics
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {generateTopicsMutation.isPending && (
                      <div className="flex items-center justify-center py-8" data-testid="loading-topics">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                          <span className="text-gray-600">Generating personalized recommendations...</span>
                        </div>
                      </div>
                    )}

                    {generateTopicsMutation.data?.recommendations && (
                      <div className="space-y-4" data-testid="recommendations-results">
                        {generateTopicsMutation.data.recommendations.map((topic: any, index: number) => (
                          <Card key={index} className="hover:border-primary transition-colors cursor-pointer">
                            <CardContent className="pt-4">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h4 className="font-medium text-gray-900 mb-1">{topic.title}</h4>
                                  <p className="text-sm text-gray-600 mb-2">{topic.description}</p>
                                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {topic.duration}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Signal className="h-3 w-3" />
                                      {topic.difficulty}
                                    </span>
                                  </div>
                                </div>
                                <Button variant="ghost" size="sm">
                                  <Bookmark className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}

                    {!generateTopicsMutation.isPending && !generateTopicsMutation.data && (
                      <div className="text-center py-8" data-testid="recommendations-empty">
                        <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">Enter a subject area to get personalized study topic recommendations</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Text Summarization Tab */}
          <TabsContent value="summarization">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Input Section */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Summarize Complex Text
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...summarizationForm}>
                      <form onSubmit={summarizationForm.handleSubmit((data) => generateSummaryMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={summarizationForm.control}
                          name="originalText"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Text to Summarize</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Paste your text here... (articles, research papers, lecture notes, etc.)"
                                  rows={12}
                                  {...field}
                                  data-testid="textarea-original-text"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={summarizationForm.control}
                            name="summaryLength"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Summary Length</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-summary-length">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="brief">Brief (2-3 sentences)</SelectItem>
                                    <SelectItem value="moderate">Moderate (1 paragraph)</SelectItem>
                                    <SelectItem value="detailed">Detailed (2-3 paragraphs)</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={summarizationForm.control}
                            name="summaryStyle"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Style</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-summary-style">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="academic">Academic</SelectItem>
                                    <SelectItem value="simple">Simple & Clear</SelectItem>
                                    <SelectItem value="bullet">Bullet Points</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <Button 
                          type="submit" 
                          className="w-full"
                          disabled={generateSummaryMutation.isPending}
                          data-testid="button-generate-summary"
                        >
                          {generateSummaryMutation.isPending ? "Generating..." : "Generate Summary"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>

                {/* Sample Text Examples */}
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-6">
                    <h4 className="text-sm font-medium text-green-900 mb-2 flex items-center gap-1">
                      <Lightbulb className="h-3 w-3" />
                      Try These Examples
                    </h4>
                    <div className="space-y-2">
                      {[
                        { key: "academic", label: "Academic research paper excerpt" },
                        { key: "news", label: "News article or blog post" },
                        { key: "textbook", label: "Textbook chapter section" }
                      ].map(({ key, label }) => (
                        <Button
                          key={key}
                          variant="outline"
                          size="sm"
                          className="w-full justify-start bg-green-100 text-green-800 hover:bg-green-200 border-green-300"
                          onClick={() => fillSampleText(key)}
                          data-testid={`button-sample-${key}`}
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Results Section */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-secondary" />
                      Generated Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {generateSummaryMutation.isPending && (
                      <div className="flex items-center justify-center py-8" data-testid="loading-summary">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                          <span className="text-gray-600">Analyzing and summarizing your text...</span>
                        </div>
                      </div>
                    )}

                    {generateSummaryMutation.data?.summary && (
                      <div className="space-y-4" data-testid="summary-results">
                        <Card className="bg-blue-50 border-blue-200">
                          <CardContent className="pt-4">
                            <h4 className="font-medium text-blue-900 mb-2">Key Points</h4>
                            <div className="text-sm text-blue-800 space-y-1">
                              {generateSummaryMutation.data.summary.keyPoints.map((point: string, index: number) => (
                                <p key={index}>• {point}</p>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Summary</h4>
                          <p className="text-gray-700 leading-relaxed">{generateSummaryMutation.data.summary.content}</p>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                          <div className="flex items-center space-x-4 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              Original: {generateSummaryMutation.data.summary.originalLength} words
                            </span>
                            <span>Summary: {generateSummaryMutation.data.summary.summaryLength} words</span>
                            <span>{generateSummaryMutation.data.summary.reduction}% reduction</span>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="sm" data-testid="button-copy-summary">
                              <Copy className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid="button-download-summary">
                              <Download className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}

                    {!generateSummaryMutation.isPending && !generateSummaryMutation.data && (
                      <div className="text-center py-8" data-testid="summary-empty">
                        <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">Paste your text above to generate a concise summary</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Quiz Generation Tab */}
          <TabsContent value="quiz">
            <div className="grid lg:grid-cols-2 gap-8">
              {/* Input Section */}
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <HelpCircle className="h-5 w-5 text-primary" />
                      Generate Practice Quiz
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...quizForm}>
                      <form onSubmit={quizForm.handleSubmit((data) => generateQuizMutation.mutate(data))} className="space-y-4">
                        <FormField
                          control={quizForm.control}
                          name="source"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Quiz Source</FormLabel>
                              <FormControl>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-2 gap-4">
                                  <div className="flex items-center space-x-2 border rounded-lg p-3">
                                    <RadioGroupItem value="topic" id="topic" />
                                    <Label htmlFor="topic" className="cursor-pointer">
                                      <div className="font-medium">Topic-Based</div>
                                      <div className="text-xs text-gray-500">Generate from a subject</div>
                                    </Label>
                                  </div>
                                  <div className="flex items-center space-x-2 border rounded-lg p-3">
                                    <RadioGroupItem value="text" id="text" />
                                    <Label htmlFor="text" className="cursor-pointer">
                                      <div className="font-medium">Text-Based</div>
                                      <div className="text-xs text-gray-500">Generate from content</div>
                                    </Label>
                                  </div>
                                </RadioGroup>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        {quizForm.watch("source") === "topic" && (
                          <FormField
                            control={quizForm.control}
                            name="topic"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Topic or Subject</FormLabel>
                                <FormControl>
                                  <Input
                                    placeholder="e.g., Photosynthesis, French Revolution, Calculus Derivatives"
                                    {...field}
                                    data-testid="input-quiz-topic"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}

                        {quizForm.watch("source") === "text" && (
                          <FormField
                            control={quizForm.control}
                            name="content"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Content for Quiz</FormLabel>
                                <FormControl>
                                  <Textarea
                                    placeholder="Paste the content you want to create quiz questions from..."
                                    rows={6}
                                    {...field}
                                    data-testid="textarea-quiz-content"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        )}

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={quizForm.control}
                            name="questionCount"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Number of Questions</FormLabel>
                                <Select onValueChange={(value) => field.onChange(parseInt(value))} defaultValue={field.value.toString()}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-question-count">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="5">5 Questions</SelectItem>
                                    <SelectItem value="10">10 Questions</SelectItem>
                                    <SelectItem value="15">15 Questions</SelectItem>
                                    <SelectItem value="20">20 Questions</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={quizForm.control}
                            name="questionType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Question Type</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger data-testid="select-question-type">
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                                    <SelectItem value="true-false">True/False</SelectItem>
                                    <SelectItem value="short-answer">Short Answer</SelectItem>
                                    <SelectItem value="mixed">Mixed Types</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={quizForm.control}
                          name="difficulty"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Difficulty Level</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-difficulty">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="easy">Easy</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="hard">Hard</SelectItem>
                                  <SelectItem value="mixed">Mixed Difficulty</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <Button 
                          type="submit" 
                          className="w-full"
                          disabled={generateQuizMutation.isPending}
                          data-testid="button-generate-quiz"
                        >
                          {generateQuizMutation.isPending ? "Generating..." : "Generate Quiz"}
                        </Button>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              </div>

              {/* Quiz Results Section */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <HelpCircle className="h-5 w-5 text-secondary" />
                        Practice Quiz
                      </div>
                      {generateQuizMutation.data && (
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" onClick={resetQuiz} data-testid="button-reset-quiz">
                            Reset
                          </Button>
                        </div>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {generateQuizMutation.isPending && (
                      <div className="flex items-center justify-center py-8" data-testid="loading-quiz">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                          <span className="text-gray-600">Creating your personalized quiz...</span>
                        </div>
                      </div>
                    )}

                    {generateQuizMutation.data?.questions && !quizCompleted && (
                      <div className="space-y-6" data-testid="quiz-content">
                        {/* Quiz Progress */}
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span>Question {currentQuestionIndex + 1} of {generateQuizMutation.data.questions.length}</span>
                          <span>Score: {Object.values(quizAnswers).length}/{generateQuizMutation.data.questions.length}</span>
                        </div>

                        {/* Progress Bar */}
                        <Progress value={((currentQuestionIndex + 1) / generateQuizMutation.data.questions.length) * 100} />

                        {/* Current Question */}
                        {(() => {
                          const currentQuestion = generateQuizMutation.data.questions[currentQuestionIndex];
                          return (
                            <div key={currentQuestion.id}>
                              <h4 className="font-medium text-gray-900 mb-4 text-lg">{currentQuestion.question}</h4>
                              
                              {currentQuestion.type === 'multiple-choice' && (
                                <div className="space-y-3">
                                  {currentQuestion.options?.map((option: string, index: number) => (
                                    <Label
                                      key={index}
                                      className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-primary transition-all"
                                    >
                                      <input
                                        type="radio"
                                        name={`question-${currentQuestion.id}`}
                                        value={String.fromCharCode(65 + index)} // A, B, C, D
                                        onChange={(e) => handleQuizAnswer(currentQuestion.id, e.target.value)}
                                        checked={quizAnswers[currentQuestion.id] === String.fromCharCode(65 + index)}
                                        className="mr-3"
                                        data-testid={`radio-option-${index}`}
                                      />
                                      <span className="text-gray-700">{option}</span>
                                    </Label>
                                  ))}
                                </div>
                              )}

                              {currentQuestion.type === 'true-false' && (
                                <div className="space-y-3">
                                  {['True', 'False'].map((option) => (
                                    <Label
                                      key={option}
                                      className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-primary transition-all"
                                    >
                                      <input
                                        type="radio"
                                        name={`question-${currentQuestion.id}`}
                                        value={option}
                                        onChange={(e) => handleQuizAnswer(currentQuestion.id, e.target.value)}
                                        checked={quizAnswers[currentQuestion.id] === option}
                                        className="mr-3"
                                        data-testid={`radio-${option.toLowerCase()}`}
                                      />
                                      <span className="text-gray-700">{option}</span>
                                    </Label>
                                  ))}
                                </div>
                              )}

                              {currentQuestion.type === 'short-answer' && (
                                <Textarea
                                  placeholder="Enter your answer..."
                                  value={quizAnswers[currentQuestion.id] || ''}
                                  onChange={(e) => handleQuizAnswer(currentQuestion.id, e.target.value)}
                                  data-testid="textarea-short-answer"
                                />
                              )}

                              {/* Navigation Buttons */}
                              <div className="flex justify-between mt-6">
                                <Button
                                  variant="outline"
                                  onClick={() => navigateQuiz('prev')}
                                  disabled={currentQuestionIndex === 0}
                                  data-testid="button-previous"
                                >
                                  <ChevronLeft className="h-4 w-4 mr-1" />
                                  Previous
                                </Button>
                                <Button
                                  onClick={() => navigateQuiz('next')}
                                  data-testid="button-next"
                                >
                                  {currentQuestionIndex === generateQuizMutation.data.questions.length - 1 ? 'Finish' : 'Next'}
                                  <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}

                    {quizCompleted && generateQuizMutation.data?.questions && (
                      <div className="space-y-6" data-testid="quiz-results">
                        <div className="text-center py-6">
                          <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
                          <h4 className="text-xl font-semibold text-gray-900 mb-2">Quiz Complete!</h4>
                          <p className="text-lg text-gray-600 mb-4">
                            You scored <span className="font-bold text-primary">{calculateQuizScore().correct} out of {calculateQuizScore().total}</span>
                          </p>
                          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                            <div className="text-center">
                              <div className="text-2xl font-bold text-green-600">{calculateQuizScore().correct}</div>
                              <div className="text-sm text-gray-600">Correct</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-red-600">{calculateQuizScore().total - calculateQuizScore().correct}</div>
                              <div className="text-sm text-gray-600">Incorrect</div>
                            </div>
                            <div className="text-center">
                              <div className="text-2xl font-bold text-primary">{calculateQuizScore().percentage}%</div>
                              <div className="text-sm text-gray-600">Score</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {!generateQuizMutation.isPending && !generateQuizMutation.data && (
                      <div className="text-center py-8" data-testid="quiz-empty">
                        <HelpCircle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-500">Generate a quiz to start practicing your knowledge</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Brain className="text-white text-sm" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">StudyMind</p>
                <p className="text-xs text-gray-500">Powered by AI</p>
              </div>
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <a href="#" className="hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-primary transition-colors">Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
