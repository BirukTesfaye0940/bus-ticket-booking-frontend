import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AlertCircle, Building2, Plus, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'

import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { adminApi, adminKeys } from '@/features/admin/admin-api'
import {
  createCompanySchema,
  createOperatorSchema,
  type CreateCompanyFormValues,
  type CreateOperatorFormValues,
} from '@/features/admin/schemas'
import { getApiErrorMessage } from '@/lib/errors'
import { shortId } from '@/lib/format'

export function AdminCompaniesPage() {
  const { t } = useTranslation(['admin', 'common', 'errors'])
  const queryClient = useQueryClient()
  const [companyDialogOpen, setCompanyDialogOpen] = useState(false)
  const [operatorDialogOpen, setOperatorDialogOpen] = useState(false)
  const [companyError, setCompanyError] = useState<string | null>(null)
  const [operatorError, setOperatorError] = useState<string | null>(null)

  const companiesQuery = useQuery({
    queryKey: adminKeys.companies(),
    queryFn: adminApi.listCompanies,
  })

  const companyForm = useForm<CreateCompanyFormValues>({
    resolver: zodResolver(createCompanySchema),
    defaultValues: { name: '', code: '' },
  })

  const operatorForm = useForm<CreateOperatorFormValues>({
    resolver: zodResolver(createOperatorSchema),
    defaultValues: {
      company_id: '',
      full_name: '',
      email: '',
      phone_number: '',
      password: '',
    },
  })

  const createCompanyMutation = useMutation({
    mutationFn: (values: CreateCompanyFormValues) =>
      adminApi.createCompany({
        name: values.name.trim(),
        code: values.code.trim().toUpperCase(),
      }),
    onSuccess: () => {
      setCompanyError(null)
      companyForm.reset()
      setCompanyDialogOpen(false)
      void queryClient.invalidateQueries({ queryKey: adminKeys.companies() })
      toast.success(t('admin:companies.created', { defaultValue: 'Company added.' }))
    },
    onError: (err) => setCompanyError(getApiErrorMessage(err, t)),
  })

  const createOperatorMutation = useMutation({
    mutationFn: (values: CreateOperatorFormValues) =>
      adminApi.createOperator({
        company_id: values.company_id,
        full_name: values.full_name.trim(),
        email: values.email.trim(),
        phone_number: values.phone_number.trim(),
        password: values.password,
      }),
    onSuccess: () => {
      setOperatorError(null)
      operatorForm.reset()
      setOperatorDialogOpen(false)
      toast.success(
        t('admin:companies.operatorCreated', {
          defaultValue: 'Operator admin account created.',
        }),
      )
    },
    onError: (err) => setOperatorError(getApiErrorMessage(err, t)),
  })

  const companies = companiesQuery.data ?? []

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('admin:companies.title', { defaultValue: 'Companies & Operators' })}
        description={t('admin:companies.subtitle', {
          defaultValue:
            'Onboard bus operators and assign their ROLE_BUS_WORKER_ADMIN accounts.',
        })}
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setOperatorError(null)
                setOperatorDialogOpen(true)
              }}
              disabled={companies.length === 0}
            >
              <UserPlus />
              {t('admin:companies.addOperator', { defaultValue: 'Add operator admin' })}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setCompanyError(null)
                setCompanyDialogOpen(true)
              }}
            >
              <Plus />
              {t('admin:companies.addCompany', { defaultValue: 'Add company' })}
            </Button>
          </div>
        }
      />

      {companiesQuery.isError ? (
        <Alert variant="danger">
          <AlertCircle />
          <AlertDescription>{getApiErrorMessage(companiesQuery.error, t)}</AlertDescription>
        </Alert>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>
            {t('admin:companies.listTitle', { defaultValue: 'Onboarded companies' })}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {companiesQuery.isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : companies.length === 0 ? (
            <EmptyState
              icon={<Building2 className="size-7" />}
              title={t('admin:companies.emptyTitle', {
                defaultValue: 'No bus companies yet',
              })}
              description={t('admin:companies.emptyDescription', {
                defaultValue:
                  'Onboard your first bus operator to create its Operator Admin account.',
              })}
              action={
                <Button size="sm" onClick={() => setCompanyDialogOpen(true)}>
                  <Plus />
                  {t('admin:companies.addCompany', { defaultValue: 'Add company' })}
                </Button>
              }
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('admin:companies.name', { defaultValue: 'Name' })}</TableHead>
                  <TableHead>{t('admin:companies.code', { defaultValue: 'Code' })}</TableHead>
                  <TableHead>{t('admin:companies.status', { defaultValue: 'Status' })}</TableHead>
                  <TableHead>{t('admin:companies.id', { defaultValue: 'Company ID' })}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">{c.name}</TableCell>
                    <TableCell className="font-mono text-xs">{c.code}</TableCell>
                    <TableCell>
                      <Badge variant={c.status === 'ACTIVE' ? 'confirmed' : 'neutral'}>
                        {c.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {shortId(c.id)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={companyDialogOpen} onOpenChange={setCompanyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('admin:companies.addCompanyTitle', { defaultValue: 'Onboard bus company' })}
            </DialogTitle>
            <DialogDescription>
              {t('admin:companies.addCompanyDesc', {
                defaultValue: 'Register a new bus operator on the platform.',
              })}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={companyForm.handleSubmit((v) => createCompanyMutation.mutate(v))}
            className="space-y-4"
            noValidate
          >
            {companyError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{companyError}</AlertDescription>
              </Alert>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="company-name">
                {t('admin:companies.name', { defaultValue: 'Company name' })}
              </Label>
              <Input
                id="company-name"
                placeholder="Selam Bus"
                {...companyForm.register('name')}
              />
              {companyForm.formState.errors.name?.message ? (
                <p className="text-xs text-destructive">
                  {t(companyForm.formState.errors.name.message)}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="company-code">
                {t('admin:companies.code', { defaultValue: 'Short code' })}
              </Label>
              <Input
                id="company-code"
                placeholder="SELAM"
                className="font-mono uppercase"
                {...companyForm.register('code')}
              />
              {companyForm.formState.errors.code?.message ? (
                <p className="text-xs text-destructive">
                  {t(companyForm.formState.errors.code.message)}
                </p>
              ) : null}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCompanyDialogOpen(false)}
              >
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" disabled={createCompanyMutation.isPending}>
                {createCompanyMutation.isPending
                  ? t('admin:staff.creating')
                  : t('admin:companies.addCompany', { defaultValue: 'Add company' })}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={operatorDialogOpen} onOpenChange={setOperatorDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t('admin:companies.addOperatorTitle', {
                defaultValue: 'Create operator admin',
              })}
            </DialogTitle>
            <DialogDescription>
              {t('admin:companies.addOperatorDesc', {
                defaultValue:
                  'Creates a ROLE_BUS_WORKER_ADMIN account scoped to the selected company.',
              })}
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={operatorForm.handleSubmit((v) => createOperatorMutation.mutate(v))}
            className="space-y-4"
            noValidate
          >
            {operatorError ? (
              <Alert variant="danger">
                <AlertCircle />
                <AlertDescription>{operatorError}</AlertDescription>
              </Alert>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="op-company">
                {t('admin:companies.company', { defaultValue: 'Company' })}
              </Label>
              <Controller
                control={operatorForm.control}
                name="company_id"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="op-company">
                      <SelectValue placeholder="Select a company" />
                    </SelectTrigger>
                    <SelectContent>
                      {companies.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name} ({c.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {operatorForm.formState.errors.company_id?.message ? (
                <p className="text-xs text-destructive">
                  {t(operatorForm.formState.errors.company_id.message)}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-name">{t('admin:staff.fullName')}</Label>
              <Input
                id="op-name"
                placeholder={t('admin:staff.fullNamePlaceholder')}
                {...operatorForm.register('full_name')}
              />
              {operatorForm.formState.errors.full_name?.message ? (
                <p className="text-xs text-destructive">
                  {t(operatorForm.formState.errors.full_name.message)}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-email">{t('admin:staff.email')}</Label>
              <Input
                id="op-email"
                type="email"
                placeholder="admin@selambus.com"
                {...operatorForm.register('email')}
              />
              {operatorForm.formState.errors.email?.message ? (
                <p className="text-xs text-destructive">
                  {t(operatorForm.formState.errors.email.message)}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-phone">{t('admin:staff.phoneNumber')}</Label>
              <Input
                id="op-phone"
                type="tel"
                placeholder={t('admin:staff.phonePlaceholder')}
                {...operatorForm.register('phone_number')}
              />
              {operatorForm.formState.errors.phone_number?.message ? (
                <p className="text-xs text-destructive">
                  {t(operatorForm.formState.errors.phone_number.message)}
                </p>
              ) : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="op-password">{t('admin:staff.password')}</Label>
              <Input
                id="op-password"
                type="password"
                placeholder={t('admin:staff.passwordPlaceholder')}
                {...operatorForm.register('password')}
              />
              {operatorForm.formState.errors.password?.message ? (
                <p className="text-xs text-destructive">
                  {t(operatorForm.formState.errors.password.message)}
                </p>
              ) : null}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOperatorDialogOpen(false)}
              >
                {t('common:actions.cancel')}
              </Button>
              <Button type="submit" disabled={createOperatorMutation.isPending}>
                {createOperatorMutation.isPending
                  ? t('admin:staff.creating')
                  : t('admin:companies.addOperator', { defaultValue: 'Add operator admin' })}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
