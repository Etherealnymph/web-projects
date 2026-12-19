.class public Lcom/etherealnymph/dim/MainActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private dial:Landroid/view/View;

.field private display:Landroid/app/AlertDialog;

.field private floatingSub:Landroid/widget/TextView;

.field private floatingSwitch:Landroid/widget/Switch;

.field private final guide:Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

.field private methodValue:Landroid/widget/TextView;

.field private settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

.field private setupSheet:Lcom/etherealnymph/dim/SetupSheet;

.field private setupShown:Z

.field private statusDot:Landroid/view/View;

.field private statusText:Landroid/widget/TextView;


# direct methods
.method public static synthetic $r8$lambda$GsH7EubFDoYUSAcSk6ErYjbJmKE(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 1

    .line 172
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->openSettings()V

    return-void
.end method

.method public static synthetic $r8$lambda$X-WgOOg7rYECPZ_vLxyScvcayEU(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->showSetup()V

    return-void
.end method

.method public static $r8$lambda$esGmcn4CDPsEZJuMUdZo8hjfAT4(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 4

    .line 264
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    .line 264
    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->click(Landroid/view/View;)V

    .line 265
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->lock(Landroid/content/Context;)I

    move-result v0

    const/4 v1, 0x1

    const/4 v2, 0x0

    if-ne v0, v1, :cond_14

    .line 267
    invoke-virtual {p0, v2, v2}, Landroid/app/Activity;->overridePendingTransition(II)V

    .line 268
    invoke-virtual {p0}, Landroid/app/Activity;->finishAndRemoveTask()V

    goto :goto_25

    :cond_14
    const/4 v1, 0x2

    if-ne v0, v1, :cond_1b

    .line 272
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->showSetup()V

    goto :goto_25

    :cond_1b
    const v0, 0x7f070050

    .line 274
    invoke-static {p0, v0, v2}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    :goto_25
    return-void
.end method

.method public static synthetic $r8$lambda$i2xgIG7L8H7699d2stA-M12B1FA(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->refresh()Z

    return-void
.end method

.method public static $r8$lambda$rC-xuORFWyuR_NyX6I0nWBfbSS8(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 82
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAccessibilityEnabled(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_12

    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAdminActive(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_10

    goto :goto_12

    :cond_10
    const/4 v0, 0x0

    goto :goto_13

    :cond_12
    :goto_12
    const/4 v0, 0x1

    :goto_13
    if-eqz v0, :cond_19

    .line 61
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->openSettings()V

    goto :goto_1c

    .line 63
    :cond_19
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->showSetup()V

    :goto_1c
    return-void
.end method

.method public static $r8$lambda$tblgtjMW6wdS6fiwr3d5nie3U9c(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 355
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->show(Landroid/app/Activity;)Landroid/app/AlertDialog;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->display:Landroid/app/AlertDialog;

    return-void
.end method

.method public static synthetic $r8$lambda$x9yuCDlRjhkiIDRezKgUUoJWqGs(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 1

    .line 58
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->openSettings()V

    return-void
.end method

.method public static $r8$lambda$yE7SOBAehFzHLBXjF-PaEXPjWcY(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 312
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAccessibilityEnabled(Landroid/content/Context;)Z

    move-result v0

    if-nez v0, :cond_d

    .line 313
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->showSetup()V

    goto :goto_2f

    .line 316
    :cond_d
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->floating(Landroid/content/Context;)Z

    move-result v0

    const/4 v1, 0x1

    xor-int/2addr v0, v1

    .line 317
    invoke-static {p0, v0}, Lcom/etherealnymph/dim/Prefs;->setFloating(Landroid/content/Context;Z)V

    .line 318
    invoke-static {}, Lcom/etherealnymph/dim/DimAccessibilityService;->peek()Lcom/etherealnymph/dim/DimAccessibilityService;

    move-result-object v2

    if-eqz v2, :cond_20

    .line 320
    invoke-virtual {v2}, Lcom/etherealnymph/dim/DimAccessibilityService;->syncBall()V

    goto :goto_2c

    :cond_20
    if-eqz v0, :cond_2c

    const v0, 0x7f07004f

    .line 322
    invoke-static {p0, v0, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object v0

    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    .line 324
    :cond_2c
    :goto_2c
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->refresh()Z

    :goto_2f
    return-void
.end method

.method public constructor <init>()V
    .registers 3

    .line 25
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    .line 38
    new-instance v0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    const/4 v1, 0x0

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;-><init>(Landroid/content/ContextWrapper;I)V

    iput-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->guide:Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    return-void
.end method

.method private addDivider(Landroid/widget/LinearLayout;)V
    .registers 6

    .line 209
    new-instance v0, Landroid/view/View;

    invoke-direct {v0, p0}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    const v1, 0x7f030009

    .line 210
    invoke-virtual {p0, v1}, Landroid/content/Context;->getColor(I)I

    move-result v1

    invoke-virtual {v0, v1}, Landroid/view/View;->setBackgroundColor(I)V

    .line 211
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v2, 0x3f800000    # 1.0f

    .line 212
    invoke-static {p0, v2}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v2

    const/4 v3, -0x1

    invoke-direct {v1, v3, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    const/high16 v2, 0x42680000    # 58.0f

    .line 213
    invoke-static {p0, v2}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result p0

    invoke-virtual {v1, p0}, Landroid/view/ViewGroup$MarginLayoutParams;->setMarginStart(I)V

    .line 214
    invoke-virtual {p1, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method private addRow(Landroid/widget/LinearLayout;III)Landroid/view/View;
    .registers 7

    .line 200
    invoke-virtual {p0}, Landroid/app/Activity;->getLayoutInflater()Landroid/view/LayoutInflater;

    move-result-object p0

    const v0, 0x7f060003

    const/4 v1, 0x0

    invoke-virtual {p0, v0, p1, v1}, Landroid/view/LayoutInflater;->inflate(ILandroid/view/ViewGroup;Z)Landroid/view/View;

    move-result-object p0

    const v0, 0x7f050012

    .line 201
    invoke-virtual {p0, v0}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ImageView;

    invoke-virtual {v0, p2}, Landroid/widget/ImageView;->setImageResource(I)V

    const p2, 0x7f050014

    .line 202
    invoke-virtual {p0, p2}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object p2

    check-cast p2, Landroid/widget/TextView;

    invoke-virtual {p2, p3}, Landroid/widget/TextView;->setText(I)V

    const p2, 0x7f050013

    .line 203
    invoke-virtual {p0, p2}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object p2

    check-cast p2, Landroid/widget/TextView;

    invoke-virtual {p2, p4}, Landroid/widget/TextView;->setText(I)V

    .line 204
    invoke-virtual {p1, p0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    return-object p0
.end method

.method private openSettings()V
    .registers 6

    .line 343
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->guide:Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    const/4 v0, 0x1

    .line 344
    iput-boolean v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupShown:Z

    .line 345
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    if-eqz v0, :cond_19

    invoke-virtual {v0}, Lcom/etherealnymph/dim/SetupSheet;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_19

    .line 346
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    invoke-virtual {v0}, Lcom/etherealnymph/dim/SetupSheet;->dismiss()V

    .line 348
    :cond_19
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    if-nez v0, :cond_36

    .line 349
    new-instance v0, Lcom/etherealnymph/dim/SettingsSheet;

    new-instance v1, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    const/4 v2, 0x2

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;-><init>(Landroid/content/ContextWrapper;I)V

    new-instance v2, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    const/4 v3, 0x3

    invoke-direct {v2, p0, v3}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;-><init>(Landroid/content/ContextWrapper;I)V

    new-instance v3, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    const/4 v4, 0x4

    invoke-direct {v3, p0, v4}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;-><init>(Landroid/content/ContextWrapper;I)V

    invoke-direct {v0, p0, v1, v2, v3}, Lcom/etherealnymph/dim/SettingsSheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;)V

    iput-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    .line 351
    :cond_36
    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->show()V

    return-void
.end method

.method private refresh()Z
    .registers 9

    .line 77
    invoke-static {}, Lcom/etherealnymph/dim/DimAccessibilityService;->peek()Lcom/etherealnymph/dim/DimAccessibilityService;

    move-result-object v0

    const/4 v1, 0x0

    const/4 v2, 0x1

    if-eqz v0, :cond_a

    move v0, v2

    goto :goto_b

    :cond_a
    move v0, v1

    :goto_b
    if-nez v0, :cond_16

    .line 219
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAccessibilityEnabled(Landroid/content/Context;)Z

    move-result v3

    if-eqz v3, :cond_14

    goto :goto_16

    :cond_14
    move v3, v1

    goto :goto_17

    :cond_16
    :goto_16
    move v3, v2

    .line 220
    :goto_17
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->effective(Landroid/content/Context;)I

    move-result v4

    const/4 v5, 0x2

    if-ne v4, v2, :cond_43

    .line 223
    iget-object v6, p0, Lcom/etherealnymph/dim/MainActivity;->statusDot:Landroid/view/View;

    invoke-virtual {v6}, Landroid/view/View;->getBackground()Landroid/graphics/drawable/Drawable;

    move-result-object v6

    invoke-virtual {v6}, Landroid/graphics/drawable/Drawable;->mutate()Landroid/graphics/drawable/Drawable;

    move-result-object v6

    const v7, 0x7f03000f

    invoke-virtual {p0, v7}, Landroid/content/Context;->getColor(I)I

    move-result v7

    invoke-virtual {v6, v7}, Landroid/graphics/drawable/Drawable;->setTint(I)V

    .line 224
    iget-object v6, p0, Lcom/etherealnymph/dim/MainActivity;->statusText:Landroid/widget/TextView;

    if-eqz v3, :cond_3c

    if-nez v0, :cond_3c

    const v0, 0x7f07004a

    goto :goto_3f

    :cond_3c
    const v0, 0x7f070047

    :goto_3f
    invoke-virtual {v6, v0}, Landroid/widget/TextView;->setText(I)V

    goto :goto_64

    .line 228
    :cond_43
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->statusDot:Landroid/view/View;

    invoke-virtual {v0}, Landroid/view/View;->getBackground()Landroid/graphics/drawable/Drawable;

    move-result-object v0

    invoke-virtual {v0}, Landroid/graphics/drawable/Drawable;->mutate()Landroid/graphics/drawable/Drawable;

    move-result-object v0

    const/high16 v6, 0x7f030000

    invoke-virtual {p0, v6}, Landroid/content/Context;->getColor(I)I

    move-result v6

    invoke-virtual {v0, v6}, Landroid/graphics/drawable/Drawable;->setTint(I)V

    .line 229
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->statusText:Landroid/widget/TextView;

    if-ne v4, v5, :cond_5e

    const v6, 0x7f070048

    goto :goto_61

    :cond_5e
    const v6, 0x7f070049

    :goto_61
    invoke-virtual {v0, v6}, Landroid/widget/TextView;->setText(I)V

    .line 234
    :goto_64
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->methodValue:Landroid/widget/TextView;

    .line 244
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->method(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v6

    if-ne v4, v2, :cond_70

    const v5, 0x7f07001a

    goto :goto_9e

    :cond_70
    const-string v7, "accessibility"

    .line 248
    invoke-virtual {v7, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v7

    if-eqz v7, :cond_82

    if-ne v4, v5, :cond_7e

    const v5, 0x7f070014

    goto :goto_9e

    :cond_7e
    const v5, 0x7f070015

    goto :goto_9e

    :cond_82
    const-string v7, "admin"

    .line 253
    invoke-virtual {v7, v6}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v6

    if-eqz v6, :cond_95

    const/4 v5, 0x3

    if-ne v4, v5, :cond_91

    const v5, 0x7f070016

    goto :goto_9e

    :cond_91
    const v5, 0x7f070017

    goto :goto_9e

    :cond_95
    if-ne v4, v5, :cond_9b

    const v5, 0x7f070018

    goto :goto_9e

    :cond_9b
    const v5, 0x7f070019

    .line 234
    :goto_9e
    invoke-virtual {v0, v5}, Landroid/widget/TextView;->setText(I)V

    .line 235
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSwitch:Landroid/widget/Switch;

    invoke-virtual {v0, v3}, Landroid/view/View;->setEnabled(Z)V

    .line 236
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSwitch:Landroid/widget/Switch;

    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->floating(Landroid/content/Context;)Z

    move-result v5

    if-eqz v5, :cond_b2

    if-eqz v3, :cond_b2

    move v5, v2

    goto :goto_b3

    :cond_b2
    move v5, v1

    :goto_b3
    invoke-virtual {v0, v5}, Landroid/widget/Switch;->setChecked(Z)V

    .line 237
    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSub:Landroid/widget/TextView;

    if-eqz v3, :cond_be

    const v0, 0x7f070020

    goto :goto_c1

    :cond_be
    const v0, 0x7f07001f

    :goto_c1
    invoke-virtual {p0, v0}, Landroid/widget/TextView;->setText(I)V

    if-nez v3, :cond_c8

    if-eq v4, v2, :cond_c9

    :cond_c8
    move v1, v2

    :cond_c9
    return v1
.end method

.method private showSetup()V
    .registers 4

    .line 328
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->guide:Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    const/4 v0, 0x1

    .line 329
    iput-boolean v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupShown:Z

    .line 330
    invoke-virtual {p0}, Landroid/app/Activity;->isFinishing()Z

    move-result v1

    if-nez v1, :cond_3b

    invoke-virtual {p0}, Landroid/app/Activity;->isDestroyed()Z

    move-result v1

    if-eqz v1, :cond_17

    goto :goto_3b

    .line 333
    :cond_17
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    if-eqz v1, :cond_26

    invoke-virtual {v1}, Lcom/etherealnymph/dim/SettingsSheet;->isShowing()Z

    move-result v1

    if-eqz v1, :cond_26

    .line 334
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    invoke-virtual {v1}, Lcom/etherealnymph/dim/SettingsSheet;->dismiss()V

    .line 336
    :cond_26
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    if-nez v1, :cond_36

    .line 337
    new-instance v1, Lcom/etherealnymph/dim/SetupSheet;

    new-instance v2, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    invoke-direct {v2, p0, v0}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;-><init>(Landroid/content/ContextWrapper;I)V

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/dim/SetupSheet;-><init>(Landroid/app/Activity;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;)V

    iput-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    .line 339
    :cond_36
    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    invoke-virtual {p0}, Lcom/etherealnymph/dim/SetupSheet;->show()V

    :cond_3b
    :goto_3b
    return-void
.end method


# virtual methods
.method protected final attachBaseContext(Landroid/content/Context;)V
    .registers 2

    .line 42
    invoke-super {p0, p1}, Landroid/app/Activity;->attachBaseContext(Landroid/content/Context;)V

    .line 43
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->apply(Landroid/app/Activity;)V

    return-void
.end method

.method protected final onCreate(Landroid/os/Bundle;)V
    .registers 11

    .line 48
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    const/high16 v0, 0x7f060000

    .line 49
    invoke-virtual {p0, v0}, Landroid/app/Activity;->setContentView(I)V

    const v0, 0x7f050015

    .line 50
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/dim/Prefs;->fit(Landroid/view/View;)V

    .line 117
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v1

    const/4 v2, 0x0

    .line 118
    invoke-virtual {v1, v2}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 119
    invoke-virtual {v1, v2}, Landroid/view/Window;->setNavigationBarColor(I)V

    .line 120
    invoke-virtual {v1, v2}, Landroid/view/Window;->setNavigationBarContrastEnforced(Z)V

    .line 121
    sget v3, Landroid/os/Build$VERSION;->SDK_INT:I

    .line 122
    invoke-virtual {v1}, Landroid/view/Window;->getAttributes()Landroid/view/WindowManager$LayoutParams;

    move-result-object v4

    const/4 v5, 0x1

    iput v5, v4, Landroid/view/WindowManager$LayoutParams;->layoutInDisplayCutoutMode:I

    const/16 v4, 0x1e

    if-lt v3, v4, :cond_31

    .line 126
    invoke-static {v1}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)V

    goto :goto_3a

    .line 128
    :cond_31
    invoke-virtual {v1}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v1

    const/16 v3, 0x700

    invoke-virtual {v1, v3}, Landroid/view/View;->setSystemUiVisibility(I)V

    .line 134
    :goto_3a
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    .line 135
    invoke-virtual {v0}, Landroid/view/View;->getPaddingTop()I

    move-result v1

    .line 136
    invoke-virtual {v0}, Landroid/view/View;->getPaddingBottom()I

    move-result v3

    .line 137
    new-instance v4, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;

    invoke-direct {v4, v1, v3}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;-><init>(II)V

    invoke-virtual {v0, v4}, Landroid/view/View;->setOnApplyWindowInsetsListener(Landroid/view/View$OnApplyWindowInsetsListener;)V

    .line 158
    invoke-virtual {v0}, Landroid/view/View;->requestApplyInsets()V

    const v0, 0x7f050006

    .line 53
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    const v0, 0x7f05001f

    .line 54
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->statusDot:Landroid/view/View;

    const v0, 0x7f050020

    .line 55
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->statusText:Landroid/widget/TextView;

    .line 57
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    new-instance v1, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/dim/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const/high16 v0, 0x7f050000

    .line 58
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;

    invoke-direct {v1, p0, v5}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/dim/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v0, 0x7f05001e

    .line 59
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;

    const/4 v3, 0x2

    invoke-direct {v1, p0, v3}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/dim/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v0, 0x7f050001

    .line 162
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/LinearLayout;

    const v1, 0x7f040010

    const v4, 0x7f070021

    const v5, 0x7f070022

    .line 164
    invoke-direct {p0, v0, v1, v4, v5}, Lcom/etherealnymph/dim/MainActivity;->addRow(Landroid/widget/LinearLayout;III)Landroid/view/View;

    move-result-object v1

    .line 166
    new-instance v4, Landroid/widget/TextView;

    invoke-direct {v4, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    iput-object v4, p0, Lcom/etherealnymph/dim/MainActivity;->methodValue:Landroid/widget/TextView;

    const/high16 v5, 0x41380000    # 11.5f

    .line 167
    invoke-virtual {v4, v3, v5}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 168
    iget-object v4, p0, Lcom/etherealnymph/dim/MainActivity;->methodValue:Landroid/widget/TextView;

    const v5, 0x7f03000d

    invoke-virtual {p0, v5}, Landroid/content/Context;->getColor(I)I

    move-result v5

    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setTextColor(I)V

    .line 169
    iget-object v4, p0, Lcom/etherealnymph/dim/MainActivity;->methodValue:Landroid/widget/TextView;

    const/high16 v5, 0x40800000    # 4.0f

    invoke-static {p0, v5}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v5

    invoke-virtual {v4, v5}, Landroid/widget/TextView;->setCompoundDrawablePadding(I)V

    .line 170
    iget-object v4, p0, Lcom/etherealnymph/dim/MainActivity;->methodValue:Landroid/widget/TextView;

    const v5, 0x7f04000e

    invoke-virtual {v4, v2, v2, v5, v2}, Landroid/widget/TextView;->setCompoundDrawablesRelativeWithIntrinsicBounds(IIII)V

    const v4, 0x7f050011

    .line 171
    invoke-virtual {v1, v4}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v5

    check-cast v5, Landroid/view/ViewGroup;

    iget-object v6, p0, Lcom/etherealnymph/dim/MainActivity;->methodValue:Landroid/widget/TextView;

    invoke-virtual {v5, v6}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 172
    new-instance v5, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;

    const/4 v6, 0x3

    invoke-direct {v5, p0, v6}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/dim/MainActivity;I)V

    invoke-virtual {v1, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 174
    invoke-direct {p0, v0}, Lcom/etherealnymph/dim/MainActivity;->addDivider(Landroid/widget/LinearLayout;)V

    const v1, 0x7f040013

    const v5, 0x7f070023

    const v6, 0x7f070025

    .line 176
    invoke-direct {p0, v0, v1, v5, v6}, Lcom/etherealnymph/dim/MainActivity;->addRow(Landroid/widget/LinearLayout;III)Landroid/view/View;

    move-result-object v1

    .line 178
    new-instance v5, Landroid/widget/TextView;

    invoke-direct {v5, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const v6, 0x7f070024

    .line 179
    invoke-virtual {v5, v6}, Landroid/widget/TextView;->setText(I)V

    const/high16 v6, 0x41400000    # 12.0f

    .line 180
    invoke-virtual {v5, v3, v6}, Landroid/widget/TextView;->setTextSize(IF)V

    const/high16 v3, 0x7f030000

    .line 181
    invoke-virtual {p0, v3}, Landroid/content/Context;->getColor(I)I

    move-result v3

    invoke-virtual {v5, v3}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v3, 0x41000000    # 8.0f

    .line 182
    invoke-static {p0, v3}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v3

    const/high16 v6, 0x40c00000    # 6.0f

    invoke-static {p0, v6}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v7

    const/high16 v8, 0x40000000    # 2.0f

    .line 183
    invoke-static {p0, v8}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v8

    invoke-static {p0, v6}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v6

    .line 182
    invoke-virtual {v5, v3, v7, v8, v6}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 184
    invoke-virtual {v1, v4}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v3

    check-cast v3, Landroid/view/ViewGroup;

    invoke-virtual {v3, v5}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 185
    new-instance v3, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;

    const/4 v5, 0x4

    invoke-direct {v3, p0, v5}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/dim/MainActivity;I)V

    invoke-virtual {v1, v3}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 187
    invoke-direct {p0, v0}, Lcom/etherealnymph/dim/MainActivity;->addDivider(Landroid/widget/LinearLayout;)V

    const v1, 0x7f04000f

    const v3, 0x7f07001e

    const v5, 0x7f070020

    .line 189
    invoke-direct {p0, v0, v1, v3, v5}, Lcom/etherealnymph/dim/MainActivity;->addRow(Landroid/widget/LinearLayout;III)Landroid/view/View;

    move-result-object v0

    const v1, 0x7f050013

    .line 191
    invoke-virtual {v0, v1}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v1

    check-cast v1, Landroid/widget/TextView;

    iput-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSub:Landroid/widget/TextView;

    .line 192
    new-instance v1, Landroid/widget/Switch;

    invoke-direct {v1, p0}, Landroid/widget/Switch;-><init>(Landroid/content/Context;)V

    iput-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSwitch:Landroid/widget/Switch;

    .line 193
    invoke-virtual {v1, v2}, Landroid/view/View;->setClickable(Z)V

    .line 194
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSwitch:Landroid/widget/Switch;

    invoke-virtual {v1, v2}, Landroid/view/View;->setFocusable(Z)V

    .line 195
    invoke-virtual {v0, v4}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v1

    check-cast v1, Landroid/view/ViewGroup;

    iget-object v2, p0, Lcom/etherealnymph/dim/MainActivity;->floatingSwitch:Landroid/widget/Switch;

    invoke-virtual {v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 196
    new-instance v1, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;

    const/4 v2, 0x5

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;-><init>(Lcom/etherealnymph/dim/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    if-eqz p1, :cond_1b0

    const-string v0, "guided"

    .line 69
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result v0

    iput-boolean v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupShown:Z

    const-string v0, "display"

    .line 70
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_199

    .line 355
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->show(Landroid/app/Activity;)Landroid/app/AlertDialog;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/dim/MainActivity;->display:Landroid/app/AlertDialog;

    goto :goto_1b0

    :cond_199
    const-string v0, "settings"

    .line 71
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1a5

    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->openSettings()V

    goto :goto_1b0

    :cond_1a5
    const-string v0, "setup"

    .line 72
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result p1

    if-eqz p1, :cond_1b0

    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->showSetup()V

    :cond_1b0
    :goto_1b0
    return-void
.end method

.method protected final onDestroy()V
    .registers 2

    .line 106
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->display:Landroid/app/AlertDialog;

    if-eqz v0, :cond_7

    invoke-virtual {v0}, Landroid/app/Dialog;->dismiss()V

    .line 107
    :cond_7
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    if-eqz v0, :cond_e

    .line 108
    invoke-virtual {v0}, Lcom/etherealnymph/dim/SetupSheet;->dismiss()V

    .line 110
    :cond_e
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    if-eqz v0, :cond_15

    .line 111
    invoke-virtual {v0}, Lcom/etherealnymph/dim/SettingsSheet;->dismiss()V

    .line 113
    :cond_15
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method protected final onPause()V
    .registers 3

    .line 100
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->guide:Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    .line 101
    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    return-void
.end method

.method protected final onResume()V
    .registers 4

    .line 87
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    .line 88
    invoke-direct {p0}, Lcom/etherealnymph/dim/MainActivity;->refresh()Z

    move-result v0

    .line 89
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    if-eqz v1, :cond_16

    invoke-virtual {v1}, Lcom/etherealnymph/dim/SetupSheet;->isShowing()Z

    move-result v1

    if-eqz v1, :cond_16

    .line 90
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    invoke-virtual {v1}, Lcom/etherealnymph/dim/SetupSheet;->refresh()V

    .line 92
    :cond_16
    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    if-eqz v1, :cond_25

    invoke-virtual {v1}, Lcom/etherealnymph/dim/SettingsSheet;->isShowing()Z

    move-result v1

    if-eqz v1, :cond_25

    iget-object v1, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    invoke-virtual {v1}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    :cond_25
    if-nez v0, :cond_34

    .line 93
    iget-boolean v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupShown:Z

    if-nez v0, :cond_34

    .line 94
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->dial:Landroid/view/View;

    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity;->guide:Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    const-wide/16 v1, 0x190

    invoke-virtual {v0, p0, v1, v2}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z

    :cond_34
    return-void
.end method

.method protected final onSaveInstanceState(Landroid/os/Bundle;)V
    .registers 6

    const-string v0, "guided"

    .line 78
    iget-boolean v1, p0, Lcom/etherealnymph/dim/MainActivity;->setupShown:Z

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    .line 79
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->setupSheet:Lcom/etherealnymph/dim/SetupSheet;

    const/4 v1, 0x1

    const/4 v2, 0x0

    if-eqz v0, :cond_15

    invoke-virtual {v0}, Lcom/etherealnymph/dim/SetupSheet;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_15

    move v0, v1

    goto :goto_16

    :cond_15
    move v0, v2

    :goto_16
    const-string v3, "setup"

    invoke-virtual {p1, v3, v0}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    .line 80
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->settingsSheet:Lcom/etherealnymph/dim/SettingsSheet;

    if-eqz v0, :cond_27

    invoke-virtual {v0}, Lcom/etherealnymph/dim/SettingsSheet;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_27

    move v0, v1

    goto :goto_28

    :cond_27
    move v0, v2

    :goto_28
    const-string v3, "settings"

    invoke-virtual {p1, v3, v0}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    .line 81
    iget-object v0, p0, Lcom/etherealnymph/dim/MainActivity;->display:Landroid/app/AlertDialog;

    if-eqz v0, :cond_38

    invoke-virtual {v0}, Landroid/app/Dialog;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_38

    goto :goto_39

    :cond_38
    move v1, v2

    :goto_39
    const-string v0, "display"

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    .line 82
    invoke-super {p0, p1}, Landroid/app/Activity;->onSaveInstanceState(Landroid/os/Bundle;)V

    return-void
.end method
