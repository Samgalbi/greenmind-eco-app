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
import { tipService, type CreateTipRequest, type UpdateTipRequest } from "@/services/admin/tip.service"
import { categoryService } from "@/services/admin/category.service"
import type { Tip, Category } from "@/types"

const DEFAULT_ITEMS_PER_PAGE = 10

export default function TipsPage() {
  const [tips, setTips] = useState<Tip[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredTips, setFilteredTips] = useState<Tip[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE)
  const [currentPage, setCurrentPage] = useState(1)
  const [isLoading, setIsLoading] = useState(true)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedTip, setSelectedTip] = useState<Tip | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [formData, setFormData] = useState<CreateTipRequest>({
    title: "",
    description: "",
    categoryId: 0,
  })

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = [...tips]
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (tip) =>
          tip.title.toLowerCase().includes(query) ||
          tip.description?.toLowerCase().includes(query) ||
          tip.content?.toLowerCase().includes(query)
      )
    }
    setFilteredTips(filtered)
    setCurrentPage(1)
  }, [searchQuery, tips])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [tipsData, categoriesData] = await Promise.all([
        tipService.getAllTips(),
        categoryService.getAllCategories(),
      ])
      setTips(tipsData)
      setFilteredTips(tipsData)
      setCategories(categoriesData)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec du chargement des données")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenAddSheet = () => {
    setSelectedTip(null)
    setFormData({ title: "", description: "", categoryId: 0 })
    setIsSheetOpen(true)
  }

  const handleOpenEditSheet = (tip: Tip) => {
    setSelectedTip(tip)
    setFormData({
      title: tip.title,
      description: tip.description || tip.content || "",
      categoryId: tip.categoryId || tip.category?.id || 0,
    })
    setIsSheetOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.categoryId) {
      toast.error("Le titre, la description et la catégorie sont requis")
      return
    }

    try {
      setIsSubmitting(true)
      if (selectedTip) {
        await tipService.updateTip(selectedTip.id, formData)
        toast.success("Astuce mise à jour avec succès")
      } else {
        await tipService.createTip(formData)
        toast.success("Astuce créée avec succès")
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
    if (!selectedTip) return
    try {
      await tipService.deleteTip(selectedTip.id)
      toast.success("Astuce supprimée avec succès")
      setIsDeleteDialogOpen(false)
      setSelectedTip(null)
      await loadData()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec de la suppression")
    }
  }

  const totalPages = Math.ceil(filteredTips.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedTips = filteredTips.slice(startIndex, startIndex + itemsPerPage)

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
              placeholder="Rechercher des astuces..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={handleOpenAddSheet}>
            <PlusIcon className="h-4 w-4" />
            <span className="ml-1.5">Ajouter une astuce</span>
          </Button>
        </div>

        <div className="px-4 lg:px-6">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Titre</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Catégorie</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">Chargement...</TableCell>
                  </TableRow>
                ) : paginatedTips.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      {searchQuery ? "Aucune astuce trouvée." : "Aucune astuce."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedTips.map((tip) => (
                    <TableRow key={tip.id}>
                      <TableCell className="font-medium">{tip.title}</TableCell>
                      <TableCell className="max-w-md truncate">{tip.description || tip.content || "-"}</TableCell>
                      <TableCell>{categories.find(c => c.id === (tip.categoryId || tip.category?.id))?.name || "-"}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreVerticalIcon className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenEditSheet(tip)}>
                              <EditIcon className="mr-2 h-4 w-4" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedTip(tip)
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
            <SheetTitle>{selectedTip ? "Modifier l'astuce" : "Ajouter une astuce"}</SheetTitle>
            <SheetDescription>
              {selectedTip ? "Mettez à jour les informations." : "Remplissez les détails."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-6 py-6 px-1">
            <div className="flex flex-col gap-2">
              <Label htmlFor="title">Titre *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Titre de l'astuce"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={6}
                placeholder="Description de l'astuce"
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
          </div>
          <SheetFooter>
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Enregistrement..." : selectedTip ? "Mettre à jour" : "Créer"}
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
              Cette action supprimera l'astuce "{selectedTip?.title}". Cette action ne peut pas être annulée.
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

