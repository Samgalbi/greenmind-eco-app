import { useState, useEffect } from "react"
import { PlusIcon, SearchIcon, EditIcon, TrashIcon, MoreVerticalIcon, DownloadIcon } from "lucide-react"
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
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { categoryService, type CreateCategoryRequest, type UpdateCategoryRequest } from "@/services/admin/category.service"
import type { Category } from "@/types"

const DEFAULT_ITEMS_PER_PAGE = 10
const ROWS_PER_PAGE_OPTIONS = [5, 10, 20, 50, 100]

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [itemsPerPage, setItemsPerPage] = useState(DEFAULT_ITEMS_PER_PAGE)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedCategories, setSelectedCategories] = useState<Set<number>>(new Set())
  const [isLoading, setIsLoading] = useState(true)
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const [formData, setFormData] = useState<CreateCategoryRequest>({
    name: "",
  })

  useEffect(() => {
    loadCategories()
  }, [])

  useEffect(() => {
    let filtered = [...categories]

    // Apply search filter
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (category) =>
          category.name.toLowerCase().includes(query)
      )
    }

    setFilteredCategories(filtered)
    setCurrentPage(1)
  }, [searchQuery, categories])

  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedCategories = filteredCategories.slice(startIndex, endIndex)

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedCategories(new Set(paginatedCategories.map(c => c.id)))
    } else {
      setSelectedCategories(new Set())
    }
  }

  const handleSelectCategory = (categoryId: number, checked: boolean) => {
    const newSelected = new Set(selectedCategories)
    if (checked) {
      newSelected.add(categoryId)
    } else {
      newSelected.delete(categoryId)
    }
    setSelectedCategories(newSelected)
  }

  const isAllSelected = paginatedCategories.length > 0 && paginatedCategories.every(c => selectedCategories.has(c.id))
  const isSomeSelected = paginatedCategories.some(c => selectedCategories.has(c.id))

  const loadCategories = async () => {
    try {
      setIsLoading(true)
      const data = await categoryService.getAllCategories()
      setCategories(data)
      setFilteredCategories(data)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec du chargement des catégories")
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenAddSheet = () => {
    setSelectedCategory(null)
    setFormData({ name: "" })
    setIsSheetOpen(true)
  }

  const handleOpenEditSheet = (category: Category) => {
    setSelectedCategory(category)
    setFormData({
      name: category.name,
    })
    setIsSheetOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.name.trim()) {
      toast.error("Le nom de la catégorie est requis")
      return
    }

    try {
      setIsSubmitting(true)
      if (selectedCategory) {
        await categoryService.updateCategory(selectedCategory.id, {
          name: formData.name.trim(),
        })
        toast.success("Catégorie mise à jour avec succès")
      } else {
        await categoryService.createCategory({
          name: formData.name.trim(),
        })
        toast.success("Catégorie créée avec succès")
      }
      setIsSheetOpen(false)
      await loadCategories()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec de l'enregistrement de la catégorie")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedCategory) return

    try {
      await categoryService.deleteCategory(selectedCategory.id)
      toast.success("Catégorie supprimée avec succès")
      setIsDeleteDialogOpen(false)
      setSelectedCategory(null)
      await loadCategories()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Échec de la suppression de la catégorie")
    }
  }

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
              placeholder="Rechercher des catégories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={handleOpenAddSheet}>
              <PlusIcon className="h-4 w-4" />
              <span className="ml-1.5">Ajouter une catégorie</span>
            </Button>
          </div>
        </div>

        <div className="px-4 lg:px-6">
          <div className="rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                      aria-label="Sélectionner tout"
                    />
                  </TableHead>
                  <TableHead>Nom</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
                      Chargement...
                    </TableCell>
                  </TableRow>
                ) : filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
                      {searchQuery ? "Aucune catégorie trouvée correspondant à vos critères." : "Aucune catégorie trouvée."}
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedCategories.has(category.id)}
                          onCheckedChange={(checked) => handleSelectCategory(category.id, checked as boolean)}
                          aria-label={`Sélectionner ${category.name}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium">{category.name}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              className="h-8 w-8 p-0"
                            >
                              <MoreVerticalIcon className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleOpenEditSheet(category)}>
                              <EditIcon className="mr-2 h-4 w-4" />
                              Modifier
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedCategory(category)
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
            {!isLoading && filteredCategories.length > 0 && (
              <div className="border-t p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="rows-per-page" className="text-sm font-medium whitespace-nowrap">
                      Lignes par page:
                    </Label>
                    <select
                      id="rows-per-page"
                      value={itemsPerPage}
                      onChange={(e) => {
                        setItemsPerPage(Number(e.target.value))
                        setCurrentPage(1)
                      }}
                      className="h-9 w-[100px] rounded-md border border-input bg-background px-3 py-1 text-sm"
                    >
                      {ROWS_PER_PAGE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                  <Pagination>
                    <PaginationContent>
                      <PaginationItem>
                        <PaginationPrevious
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            if (currentPage > 1) setCurrentPage(currentPage - 1)
                          }}
                          className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                        if (
                          page === 1 ||
                          page === totalPages ||
                          (page >= currentPage - 1 && page <= currentPage + 1)
                        ) {
                          return (
                            <PaginationItem key={page}>
                              <PaginationLink
                                href="#"
                                onClick={(e) => {
                                  e.preventDefault()
                                  setCurrentPage(page)
                                }}
                                isActive={currentPage === page}
                              >
                                {page}
                              </PaginationLink>
                            </PaginationItem>
                          )
                        } else if (page === currentPage - 2 || page === currentPage + 2) {
                          return (
                            <PaginationItem key={page}>
                              <PaginationEllipsis />
                            </PaginationItem>
                          )
                        }
                        return null
                      })}
                      <PaginationItem>
                        <PaginationNext
                          href="#"
                          onClick={(e) => {
                            e.preventDefault()
                            if (currentPage < totalPages) setCurrentPage(currentPage + 1)
                          }}
                          className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                        />
                      </PaginationItem>
                    </PaginationContent>
                  </Pagination>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>
              {selectedCategory ? "Modifier la catégorie" : "Ajouter une nouvelle catégorie"}
            </SheetTitle>
            <SheetDescription>
              {selectedCategory
                ? "Mettez à jour les informations de la catégorie ci-dessous."
                : "Remplissez les détails pour créer une nouvelle catégorie."}
            </SheetDescription>
          </SheetHeader>
          <div className="flex flex-col gap-6 py-6 px-1">
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">Nom *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Entrez le nom de la catégorie"
              />
            </div>
          </div>
          <SheetFooter className="gap-2">
            <Button onClick={handleSubmit} disabled={isSubmitting}>
              {isSubmitting ? "Enregistrement..." : selectedCategory ? "Mettre à jour" : "Créer"}
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsSheetOpen(false)}
              disabled={isSubmitting}
            >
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
              Cette action supprimera la catégorie "{selectedCategory?.name}" et toutes ses données associées.
              Cette action ne peut pas être annulée.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete} 
              className="bg-red-600 text-white hover:bg-red-700 focus:ring-red-600"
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

