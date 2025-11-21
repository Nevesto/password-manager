"use client"

import * as React from "react"
import { Copy, RefreshCw, Check, Download, Lock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { motion, AnimatePresence } from "framer-motion"

export function PasswordGenerator() {
  const [password, setPassword] = React.useState("")
  const [length, setLength] = React.useState([16])
  const [options, setOptions] = React.useState({
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  })
  const [copied, setCopied] = React.useState(false)
  const [credentialName, setCredentialName] = React.useState("")
  const [credentialNotes, setCredentialNotes] = React.useState("")
  const [exportFormat, setExportFormat] = React.useState<"json" | "txt">("json")
  const [exporting, setExporting] = React.useState(false)

  const generatePassword = React.useCallback(() => {
    const charset = {
      uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      lowercase: "abcdefghijklmnopqrstuvwxyz",
      numbers: "0123456789",
      symbols: "!@#$%^&*()_+~`|}{[]:;?><,./-=",
    }

    let chars = ""
    if (options.uppercase) chars += charset.uppercase
    if (options.lowercase) chars += charset.lowercase
    if (options.numbers) chars += charset.numbers
    if (options.symbols) chars += charset.symbols

    if (chars === "") return

    let generatedPassword = ""
    for (let i = 0; i < length[0]; i++) {
      generatedPassword += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    setPassword(generatedPassword)
  }, [length, options])

  React.useEffect(() => {
    generatePassword()
  }, [generatePassword])

  const copyToClipboard = () => {
    navigator.clipboard.writeText(password)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const calculateStrength = () => {
    let strength = 0
    if (length[0] > 8) strength += 1
    if (length[0] > 12) strength += 1
    if (options.uppercase) strength += 1
    if (options.numbers) strength += 1
    if (options.symbols) strength += 1
    return strength
  }

  const strength = calculateStrength()
  const strengthColor = 
    strength <= 2 ? "bg-red-500" : 
    strength <= 4 ? "bg-yellow-500" : 
    "bg-green-500"

  const exportCredential = React.useCallback(() => {
    if (!password) return

    setExporting(true)

    const now = new Date()
    const exportPayload = {
      name: credentialName.trim() || "Untitled Credential",
      password,
      length: length[0],
      rules: options,
      notes: credentialNotes.trim() || undefined,
      exportedAt: now.toISOString(),
      format: exportFormat,
    }

    const fileContents = exportFormat === "json"
      ? JSON.stringify(exportPayload, null, 2)
      : [
          `Credential: ${exportPayload.name}`,
          `Password: ${password}`,
          `Length: ${length[0]}`,
          `Uppercase: ${options.uppercase ? "enabled" : "disabled"}`,
          `Lowercase: ${options.lowercase ? "enabled" : "disabled"}`,
          `Numbers: ${options.numbers ? "enabled" : "disabled"}`,
          `Symbols: ${options.symbols ? "enabled" : "disabled"}`,
          exportPayload.notes ? `Notes: ${exportPayload.notes}` : undefined,
          `Exported At: ${exportPayload.exportedAt}`,
        ].filter(Boolean).join("\n")

    const blob = new Blob([fileContents], {
      type: exportFormat === "json" ? "application/json" : "text/plain",
    })

    const slugBase = (credentialName.trim() || "securepass").replace(/[^a-z0-9-_]+/gi, "-")
    const timestamp = now.toISOString().replace(/[:.]/g, "-")
    const fileName = `${slugBase.toLowerCase()}-${timestamp}.${exportFormat}`

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = url
    anchor.download = fileName
    document.body.appendChild(anchor)
    anchor.click()
    document.body.removeChild(anchor)
    URL.revokeObjectURL(url)

    setTimeout(() => setExporting(false), 300)
  }, [credentialName, credentialNotes, exportFormat, length, options, password])

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl border-muted/40 backdrop-blur-sm bg-background/80">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-center">Generate Password</CardTitle>
        <CardDescription className="text-center">Customize your secure password</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="relative">
          <div className="flex items-center space-x-2">
            <Input 
              value={password} 
              readOnly 
              className="text-lg font-mono h-12 pr-12 bg-muted/50"
            />
            <Button 
              size="icon" 
              variant="outline" 
              className="absolute right-3 top-1 h-10 w-10"
              onClick={copyToClipboard}
            >
              <AnimatePresence mode="wait" initial={false}>
                {copied ? (
                  <motion.div
                    key="check"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                  >
                    <Check className="h-4 w-4 text-green-500" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="copy"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                  >
                    <Copy className="h-4 w-4" />
                  </motion.div>
                )}
              </AnimatePresence>
            </Button>
          </div>
          <div className="h-1 w-full mt-2 bg-muted rounded-full overflow-hidden">
            <motion.div 
              className={`h-full ${strengthColor}`} 
              initial={{ width: 0 }}
              animate={{ width: `${(strength / 5) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Password Length</Label>
              <span className="font-mono text-muted-foreground">{length[0]}</span>
            </div>
            <Slider
              value={length}
              onValueChange={setLength}
              max={32}
              min={6}
              step={1}
              className="cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="uppercase">Uppercase</Label>
              <Switch
                id="uppercase"
                checked={options.uppercase}
                onCheckedChange={(checked) => setOptions({ ...options, uppercase: checked })}
              />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="lowercase">Lowercase</Label>
              <Switch
                id="lowercase"
                checked={options.lowercase}
                onCheckedChange={(checked) => setOptions({ ...options, lowercase: checked })}
              />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="numbers">Numbers</Label>
              <Switch
                id="numbers"
                checked={options.numbers}
                onCheckedChange={(checked) => setOptions({ ...options, numbers: checked })}
              />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <Label htmlFor="symbols">Symbols</Label>
              <Switch
                id="symbols"
                checked={options.symbols}
                onCheckedChange={(checked) => setOptions({ ...options, symbols: checked })}
              />
            </div>
          </div>
        </div>

        <Button className="w-full" size="lg" onClick={generatePassword}>
          <RefreshCw className="mr-2 h-4 w-4" /> Generate New Password
        </Button>

        <div className="rounded-xl border border-dashed border-muted/70 p-5 space-y-4">
          <div>
            <h3 className="text-lg font-semibold">Export Credential</h3>
            <p className="text-sm text-muted-foreground">
              Add context before saving your password locally.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="credential-name">Platform / App Name</Label>
              <Input
                id="credential-name"
                value={credentialName}
                onChange={(event) => setCredentialName(event.target.value)}
                placeholder="e.g. Banking Portal"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="export-format">Export Format</Label>
              <select
                id="export-format"
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={exportFormat}
                onChange={(event) => setExportFormat(event.target.value as "json" | "txt")}
              >
                <option value="json">JSON (.json)</option>
                <option value="txt">Plain Text (.txt)</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="credential-notes">Notes (optional)</Label>
            <textarea
              id="credential-notes"
              value={credentialNotes}
              onChange={(event) => setCredentialNotes(event.target.value)}
              placeholder="Add hints, recovery info, or usage details"
              className="min-h-[96px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
          <Button
            className="w-full"
            size="lg"
            variant="secondary"
            onClick={exportCredential}
            disabled={!password || exporting}
          >
            <Download className="mr-2 h-4 w-4" />
            {exporting ? "Preparing file..." : "Export Password"}
          </Button>
        </div>

        <div className="rounded-xl border border-muted/60 bg-muted/20 p-5 space-y-3">
          <div className="flex items-center gap-3">
            <Lock className="h-5 w-5 text-muted-foreground" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Encrypted Vault</p>
              <p className="text-sm text-muted-foreground">In development</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Upcoming releases will let you encrypt exported credentials with custom passphrases.
          </p>
          <div className="grid gap-3 md:grid-cols-2">
            <Button variant="outline" disabled className="justify-start">
              Enable encryption (coming soon)
            </Button>
            <Button variant="outline" disabled className="justify-start">
              Decrypt saved file (coming soon)
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
