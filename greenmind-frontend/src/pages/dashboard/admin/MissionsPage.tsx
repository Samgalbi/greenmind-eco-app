import { useState, useEffect } from "react"
import { PlusIcon, SearchIcon, EditIcon, TrashIcon, MoreVerticalIcon } from "lucide-react"
import { toast } from "sonner"
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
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
import { missionService, type CreateMissionRequest, type UpdateMissionRequest } from "@/services/admin/mission.service"
import { categoryService } from "@/services/admin/category.service"
import type { Mission, Category } from "@/types"

const DEFAULT_ITEMS_PER_PAGE = 10

export default function MissionsPage() {
  const [missions, setMissions] = useState<Mission[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredMissions, setFilteredMissions] = useState<Mission[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [formData, setFormData] = useState<CreateMissionRequest>({
    title: "",
    description: "",
    categoryId: 0,
    duration: 1,
    points: 0,
    co2Impact: 0,
    difficulty: "FACILE",
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = [...missions]
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (mission) =>
          mission.title.toLowerCase().includes(query) ||
          mission.description?.toLowerCase().includes(query)
      )
    }
    setFilteredMissions(filtered)
    setCurrentPage(1)
  }, [searchQuery, missions])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [missionsData, categoriesData] = await Promise.all([
        missionService.getAllMissions(),
        categoryService.getAllCategories(),
      ])
      setMissions(missionsData)
      setFilteredMissions(missionsData)
      setCategories(categoriesData)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec du chargement des données")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenAddSheet = () => {
    setSelectedMission(null)
    setFormData({ 
      title: "", 
      description: "", 
      categoryId: 0, 
      duration: 1,
      points: 0, 
      co2Impact: 0,
      difficulty: "FACILE",
    })
    setIsSheetOpen(true)
  }

  const handleOpenEditSheet = (mission: Mission) => {
    setSelectedMission(mission)
    setFormData({
      title: mission.title,
      description: mission.description || "",
      categoryId: mission.categoryId || mission.category?.id || 0,
      duration: mission.duration || 1,
      points: mission.points || 0,
      co2Impact: mission.co2Impact || 0,
      difficulty: (mission.difficulty as "FACILE" | "MOYENNE" | "DIFFICILE") || "FACILE",
    })
    setIsSheetOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.categoryId || !formData.duration || !formData.points || formData.co2Impact === undefined) {
      toast.error("Tous les champs obligatoires doivent être remplis")
      return
    }

    try {
      setIsSubmitting(true)
      if (selectedMission) {
        await missionService.updateMission(selectedMission.id, formData)
        toast.success("Mission mise à jour avec succès")
      } else {
        await missionService.createMission(formData)
        toast.success("Mission créée avec succès")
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
    if (!selectedMission) return
    try {
      await missionService.deleteMission(selectedMission.id)
      toast.success("Mission supprimée avec succès")
      setIsDeleteDialogOpen(false)
      setSelectedMission(null)
      await loadData()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec de la suppression")
    }
  }

  const totalPages = Math.ceil(filteredMissions.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedMissions = filteredMissions.slice(startIndex, startIndex + itemsPerPage)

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
              placeholder="Rechercher des missions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={handleOpenAddSheet}>
            <PlusIcon className="h-4 w-4" />
            <span className="ml-1.5">Ajouter une mission</span>
          </Button>
        </div>

        <div className="px-4 lg:px-6">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Durée</TableHead>
                  <TableHead>Points</TableHead>
                  <TableHead>CO₂ Impact</TableHead>
                  <TableHead>Difficulté</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">Chargement...</TableCell>
                  </TableRow>
                ) : paginatedMissions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      {searchQuery ? "Aucune mission trouvée." : "Aucune mission."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedMissions.map((mission) => (
                    <TableRow key={mission.id}>
                      <TableCell className="font-medium">{mission.title}</TableCell>
                      <TableCell className="max-w-md truncate">{mission.description || "-"}</TableCell>
                      <TableCell>{mission.duration || 0} jour(s)</TableCell>
                      <TableCell>{mission.points || 0}</TableCell>
                      <TableCell>{mission.co2Impact?.toFixed(2) || "0.00"} kg</TableCell>
                      <TableCell>{mission.difficulty || "-"}</TableCell>
                      <TableCell>{categories.find(c => c.id === (mission.categoryId || mission.category?.id))?.name || "-"}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreVerticalIcon className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenEditSheet(mission)}>
                              <EditIcon className="mr-2 h-4 w-4" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedMission(mission)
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
        <SheetContent className="overflow-y-auto max-h-screen">
          <SheetHeader>
            <SheetTitle>{selectedMission ? "Modifier la mission" : "Ajouter une mission"}</SheetTitle>
            <SheetDescription>
              {selectedMission ? "Mettez à jour les informations." : "Remplissez les détails."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-6 py-6 px-1">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Titre *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Titre de la mission"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={4}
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
              <Label htmlFor="duration">Durée (jours) *</Label>
              <Input
                id="duration"
                type="number"
                min="1"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="points">Points *</Label>
              <Input
                id="points"
                type="number"
                min="1"
                value={formData.points}
                onChange={(e) => setFormData({ ...formData, points: Number(e.target.value) })}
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
          </div>
          <SheetFooter>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Enregistrement..." : selectedMission ? "Mettre à jour" : "Créer"}
            </Button>
            <Button variant="outline" onClick={() => setIsSheetOpen(false)} disabled={isSubmitting}>
              Annuler
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Êtes-vous sûr ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action supprimera la mission "{selectedMission?.title}". Cette action ne peut pas être annulée.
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

