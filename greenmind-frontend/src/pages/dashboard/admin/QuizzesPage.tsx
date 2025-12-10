import { useState, useEffect } from "react"
import { PlusIcon, SearchIcon, EditIcon, TrashIcon, MoreVerticalIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { toast } from "sonner"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { quizService, type CreateQuizRequest, type UpdateQuizRequest, type QuestionRequest } from "@/services/admin/quiz.service"
import { categoryService } from "@/services/admin/category.service"
import type { Quiz, Category } from "@/types"

const DEFAULT_ITEMS_PER_PAGE = 10

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredQuizzes, setFilteredQuizzes] = useState<Quiz[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedQuiz, setSelectedQuiz] = useState<Quiz | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState<1 | 2>(1)
  
  const [formData, setFormData] = useState<CreateQuizRequest>({
    title: "",
    categoryId: 0,
    difficulty: "FACILE",
    rewardPoints: 0,
    co2Impact: 0,
    questions: [],
  })
  
  const [currentQuestion, setCurrentQuestion] = useState<QuestionRequest>({
    content: "",
    responses: ["", ""],
    correctResponse: "",
  })
  const [editingQuestionIndex, setEditingQuestionIndex] = useState<number | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = [...quizzes]
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (quiz) =>
          quiz.title.toLowerCase().includes(query)
      )
    }
    setFilteredQuizzes(filtered)
    setCurrentPage(1)
  }, [searchQuery, quizzes])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [quizzesData, categoriesData] = await Promise.all([
        quizService.getAllQuizzes(),
        categoryService.getAllCategories(),
      ])
      setQuizzes(quizzesData)
      setFilteredQuizzes(quizzesData)
      setCategories(categoriesData)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec du chargement des données")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenAddSheet = () => {
    setSelectedQuiz(null)
    setFormData({ 
      title: "", 
      categoryId: 0, 
      difficulty: "FACILE",
      rewardPoints: 0, 
      co2Impact: 0,
      questions: [] 
    })
    setCurrentQuestion({
      content: "",
      responses: ["", ""],
      correctResponse: "",
    })
    setEditingQuestionIndex(null)
    setCurrentStep(1)
    setIsSheetOpen(true)
  }

  const handleOpenEditSheet = (quiz: Quiz) => {
    setSelectedQuiz(quiz)
    const questions: QuestionRequest[] = (quiz.questions || []).map(q => ({
      content: q.content,
      responses: q.responses,
      correctResponse: q.correctResponse,
    }))
    setFormData({
      title: quiz.title,
      categoryId: quiz.categoryId || quiz.category?.id || 0,
      difficulty: (quiz.difficulty as "FACILE" | "MOYENNE" | "DIFFICILE") || "FACILE",
      rewardPoints: quiz.rewardPoints || 0,
      co2Impact: quiz.co2Impact || 0,
      questions: questions,
    })
    setCurrentQuestion({
      content: "",
      responses: ["", ""],
      correctResponse: "",
    })
    setEditingQuestionIndex(null)
    setCurrentStep(1)
    setIsSheetOpen(true)
  }
  
  const handleNextStep = () => {
    if (!formData.title.trim() || !formData.categoryId || !formData.rewardPoints || formData.co2Impact === undefined) {
      toast.error("Veuillez remplir tous les champs obligatoires avant de continuer")
      return
    }
    setCurrentStep(2)
  }
  
  const handlePreviousStep = () => {
    setCurrentStep(1)
  }
  
  const handleAddQuestion = () => {
    if (!currentQuestion.content.trim() || !currentQuestion.correctResponse.trim()) {
      toast.error("Le contenu de la question et la réponse correcte sont requis")
      return
    }
    const validResponses = currentQuestion.responses.filter(r => r.trim() !== "")
    if (validResponses.length < 2) {
      toast.error("Au moins 2 réponses sont requises")
      return
    }
    if (!validResponses.includes(currentQuestion.correctResponse)) {
      toast.error("La réponse correcte doit être parmi les réponses proposées")
      return
    }
    
    if (editingQuestionIndex !== null) {
      // Mise à jour d'une question existante
      const updatedQuestions = [...formData.questions]
      updatedQuestions[editingQuestionIndex] = {
        content: currentQuestion.content,
        responses: validResponses,
        correctResponse: currentQuestion.correctResponse,
      }
      setFormData({
        ...formData,
        questions: updatedQuestions,
      })
      setEditingQuestionIndex(null)
    } else {
      // Ajout d'une nouvelle question
      setFormData({
        ...formData,
        questions: [...formData.questions, {
          content: currentQuestion.content,
          responses: validResponses,
          correctResponse: currentQuestion.correctResponse,
        }],
      })
    }
    
    setCurrentQuestion({
      content: "",
      responses: ["", ""],
      correctResponse: "",
    })
  }
  
  const handleEditQuestion = (index: number) => {
    const question = formData.questions[index]
    setCurrentQuestion({
      content: question.content,
      responses: question.responses.length >= 2 ? question.responses : [...question.responses, ""],
      correctResponse: question.correctResponse,
    })
    setEditingQuestionIndex(index)
  }
  
  const handleAddResponse = () => {
    setCurrentQuestion({
      ...currentQuestion,
      responses: [...currentQuestion.responses, ""],
    })
  }
  
  const handleRemoveResponse = (index: number) => {
    if (currentQuestion.responses.length <= 2) {
      toast.error("Au moins 2 réponses sont requises")
      return
    }
    const newResponses = currentQuestion.responses.filter((_, i) => i !== index)
    const newCorrectResponse = currentQuestion.correctResponse === currentQuestion.responses[index] 
      ? "" 
      : currentQuestion.correctResponse
    setCurrentQuestion({
      ...currentQuestion,
      responses: newResponses,
      correctResponse: newCorrectResponse,
    })
  }
  
  const handleRemoveQuestion = (index: number) => {
    setFormData({
      ...formData,
      questions: formData.questions.filter((_, i) => i !== index),
    })
  }

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.categoryId || formData.questions.length === 0) {
      toast.error("Le titre, la catégorie et au moins une question sont requis")
      return
    }

    try {
      setIsSubmitting(true)
      if (selectedQuiz) {
        await quizService.updateQuiz(selectedQuiz.id, formData)
        toast.success("Quiz mis à jour avec succès")
      } else {
        await quizService.createQuiz(formData)
        toast.success("Quiz créé avec succès")
      }
      setIsSheetOpen(false)
      await loadData()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec de l'enregistrement")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedQuiz) return
    try {
      await quizService.deleteQuiz(selectedQuiz.id)
      toast.success("Quiz supprimé avec succès")
      setIsDeleteDialogOpen(false)
      setSelectedQuiz(null)
      await loadData()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec de la suppression")
    }
  }

  const totalPages = Math.ceil(filteredQuizzes.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedQuizzes = filteredQuizzes.slice(startIndex, startIndex + itemsPerPage)

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0">
          <div className="@container/main flex flex-1 flex-col gap-4">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
        <div className="flex flex-col gap-4 px-4 md:flex-row md:items-center md:justify-between lg:px-6">
          <div className="relative flex-1 max-w-sm">
            <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher des quiz..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={handleOpenAddSheet}>
            <PlusIcon className="h-4 w-4" />
            <span className="ml-1.5">Ajouter un quiz</span>
          </Button>
        </div>

        <div className="px-4 lg:px-6">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>CO₂ Impact</TableHead>
                  <TableHead>Questions</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead>Difficulté</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">Chargement...</TableCell>
                  </TableRow>
                ) : paginatedQuizzes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center">
                      {searchQuery ? "Aucun quiz trouvé." : "Aucun quiz."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedQuizzes.map((quiz) => (
                    <TableRow key={quiz.id}>
                      <TableCell className="font-medium">{quiz.title}</TableCell>
                      <TableCell>{quiz.rewardPoints || 0}</TableCell>
                      <TableCell>{quiz.co2Impact?.toFixed(2) || "0.00"} kg</TableCell>
                      <TableCell>{quiz.questions?.length || 0}</TableCell>
                      <TableCell>{categories.find(c => c.id === (quiz.categoryId || quiz.category?.id))?.name || "-"}</TableCell>
                      <TableCell>{quiz.difficulty || "-"}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreVerticalIcon className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenEditSheet(quiz)}>
                              <EditIcon className="mr-2 h-4 w-4" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedQuiz(quiz)
                                setIsDeleteDialogOpen(true)
                              }}
                              className="text-destructive"
                            >
                              <TrashIcon className="mr-2 h-4 w-4" />
                              Supprimer
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent className="overflow-y-auto max-h-screen flex flex-col">
          <SheetHeader>
            <SheetTitle>{selectedQuiz ? "Modifier le quiz" : "Ajouter un quiz"}</SheetTitle>
            <SheetDescription>
              {selectedQuiz ? "Mettez à jour les informations." : "Remplissez les détails."}
            </SheetDescription>
            <div className="flex items-center gap-2 pt-4">
              <div className={`flex-1 h-2 rounded-full ${currentStep >= 1 ? "bg-primary" : "bg-muted"}`} />
              <div className={`flex-1 h-2 rounded-full ${currentStep >= 2 ? "bg-primary" : "bg-muted"}`} />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <span className={currentStep === 1 ? "font-medium text-foreground" : ""}>Informations générales</span>
              <span className={currentStep === 2 ? "font-medium text-foreground" : ""}>Questions</span>
            </div>
          </SheetHeader>
          
          <div className="flex-1 overflow-y-auto py-6 px-1">
            {currentStep === 1 ? (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="title">Titre *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="Titre du quiz"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="categoryId">Catégorie *</Label>
                  <Select
                    value={formData.categoryId > 0 ? formData.categoryId.toString() : undefined}
                    onValueChange={(value) => setFormData({ ...formData, categoryId: Number(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une catégorie" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="difficulty">Difficulté *</Label>
                  <Select
                    value={formData.difficulty}
                    onValueChange={(value) => setFormData({ ...formData, difficulty: value as "FACILE" | "MOYENNE" | "DIFFICILE" })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionner une difficulté" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="FACILE">Facile</SelectItem>
                      <SelectItem value="MOYENNE">Moyenne</SelectItem>
                      <SelectItem value="DIFFICILE">Difficile</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="rewardPoints">Points de récompense *</Label>
                  <Input
                    id="rewardPoints"
                    type="number"
                    min="0"
                    value={formData.rewardPoints}
                    onChange={(e) => setFormData({ ...formData, rewardPoints: Number(e.target.value) })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="co2Impact">Impact CO₂ (kg) *</Label>
                  <Input
                    id="co2Impact"
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.co2Impact}
                    onChange={(e) => setFormData({ ...formData, co2Impact: Number(e.target.value) })}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between mb-2">
                  <Label className="text-base font-semibold">Questions ({formData.questions.length})</Label>
                </div>
                
                {formData.questions.length > 0 && (
                  <div className="space-y-4 mb-6">
                    {formData.questions.map((q, idx) => (
                      <div key={idx} className="p-4 border rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                        <div className="flex items-start justify-between mb-3">
                          <span className="text-sm font-semibold text-foreground">Question {idx + 1}</span>
                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditQuestion(idx)}
                              className="h-8"
                            >
                              <EditIcon className="h-4 w-4" />
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveQuestion(idx)}
                              className="h-8 text-destructive hover:text-destructive"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-sm font-medium mb-3 text-foreground">{q.content}</p>
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-muted-foreground mb-1">Réponses :</div>
                          <div className="flex flex-wrap gap-2">
                            {q.responses.map((response, rIdx) => (
                              <div
                                key={rIdx}
                                className={`px-3 py-1.5 rounded-md text-xs border ${
                                  response === q.correctResponse
                                    ? "bg-green-100 border-green-300 text-green-800 font-medium"
                                    : "bg-background border-border text-foreground"
                                }`}
                              >
                                {response}
                                {response === q.correctResponse && (
                                  <span className="ml-1">✓</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="space-y-6 p-5 border rounded-lg bg-card">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-semibold">
                      {editingQuestionIndex !== null ? "Modifier la question" : "Nouvelle question"}
                    </Label>
                    {editingQuestionIndex !== null && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCurrentQuestion({
                            content: "",
                            responses: ["", ""],
                            correctResponse: "",
                          })
                          setEditingQuestionIndex(null)
                        }}
                      >
                        Annuler
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <Label htmlFor="questionContent" className="text-sm font-medium">Contenu de la question *</Label>
                    <Textarea
                      id="questionContent"
                      value={currentQuestion.content}
                      onChange={(e) => setCurrentQuestion({ ...currentQuestion, content: e.target.value })}
                      rows={3}
                      placeholder="Entrez la question"
                      className="resize-none"
                    />
                  </div>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-medium">Réponses *</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAddResponse}
                        className="h-8"
                      >
                        <PlusIcon className="h-3.5 w-3.5 mr-1.5" />
                        Ajouter une réponse
                      </Button>
                    </div>
                    <div className="space-y-3">
                      {currentQuestion.responses.map((response, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <div className="flex-1">
                            <Input
                              id={`response-${idx}`}
                              value={response}
                              onChange={(e) => {
                                const newResponses = [...currentQuestion.responses]
                                newResponses[idx] = e.target.value
                                setCurrentQuestion({ ...currentQuestion, responses: newResponses })
                              }}
                              placeholder={`Réponse ${idx + 1}`}
                              className="w-full"
                            />
                          </div>
                          {currentQuestion.responses.length > 2 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveResponse(idx)}
                              className="h-9 w-9 p-0 text-destructive hover:text-destructive"
                            >
                              <TrashIcon className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-3">
                    <Label htmlFor="correctResponse" className="text-sm font-medium">Réponse correcte *</Label>
                    <Select
                      value={currentQuestion.correctResponse}
                      onValueChange={(value) => setCurrentQuestion({ ...currentQuestion, correctResponse: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner la réponse correcte" />
                      </SelectTrigger>
                      <SelectContent>
                        {currentQuestion.responses.filter(r => r.trim() !== "").map((r, idx) => (
                          <SelectItem key={idx} value={r}>
                            {r}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button
                    type="button"
                    variant={editingQuestionIndex !== null ? "default" : "outline"}
                    onClick={handleAddQuestion}
                    className="w-full"
                  >
                    <PlusIcon className="h-4 w-4 mr-2" />
                    {editingQuestionIndex !== null ? "Mettre à jour la question" : "Ajouter cette question"}
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          <SheetFooter className="border-t pt-4 mt-4 gap-2">
            {currentStep === 1 ? (
              <>
                <Button variant="outline" onClick={() => setIsSheetOpen(false)} disabled={isSubmitting} className="flex-1">
                  Annuler
                </Button>
                <Button onClick={handleNextStep} className="flex-1">
                  Suivant
                  <ChevronRightIcon className="h-4 w-4 ml-2" />
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={handlePreviousStep} disabled={isSubmitting} className="flex-1">
                  <ChevronLeftIcon className="h-4 w-4 mr-2" />
                  Précédent
                </Button>
                <Button variant="outline" onClick={() => setIsSheetOpen(false)} disabled={isSubmitting}>
                  Annuler
                </Button>
                <Button onClick={handleSubmit} disabled={isSubmitting}>
                  {isSubmitting ? "Enregistrement..." : selectedQuiz ? "Mettre à jour" : "Créer"}
                </Button>
              </>
            )}
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera le quiz "{selectedQuiz?.title}". Cette action ne peut pas être annulée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
            </div>
          </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

