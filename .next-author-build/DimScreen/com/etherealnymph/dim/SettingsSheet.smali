.class final Lcom/etherealnymph/dim/SettingsSheet;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field private checkAccessibility:Landroid/widget/ImageView;

.field private checkAdmin:Landroid/widget/ImageView;

.field private checkAuto:Landroid/widget/ImageView;

.field private dialog:Landroid/app/Dialog;

.field private floatingSub:Landroid/widget/TextView;

.field private floatingSwitch:Landroid/widget/Switch;

.field private hapticsSwitch:Landroid/widget/Switch;

.field private final host:Landroid/app/Activity;

.field private final onChanged:Ljava/lang/Runnable;

.field private final openDisplay:Ljava/lang/Runnable;

.field private final openSetup:Ljava/lang/Runnable;

.field private revokeRow:Landroid/view/View;


# direct methods
.method public static $r8$lambda$A62R8Nrq5zwtvlQtJuyqAFnxJTg(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 3

    .line 125
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    const-string v1, "accessibility"

    invoke-static {v0, v1}, Lcom/etherealnymph/dim/Prefs;->setMethod(Landroid/app/Activity;Ljava/lang/String;)V

    .line 126
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 127
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->onChanged:Ljava/lang/Runnable;

    if-eqz p0, :cond_11

    .line 128
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_11
    return-void
.end method

.method public static $r8$lambda$NAQbh81FM1N9JX_lKbPh7KDhVNE(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 5

    .line 133
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    .line 133
    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->isAccessibilityEnabled(Landroid/content/Context;)Z

    move-result v1

    if-nez v1, :cond_13

    .line 134
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->dismiss()V

    .line 135
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->openSetup:Ljava/lang/Runnable;

    if-eqz p0, :cond_3c

    .line 136
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    goto :goto_3c

    .line 140
    :cond_13
    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->floating(Landroid/content/Context;)Z

    move-result v1

    const/4 v2, 0x1

    xor-int/2addr v1, v2

    .line 141
    invoke-static {v0, v1}, Lcom/etherealnymph/dim/Prefs;->setFloating(Landroid/content/Context;Z)V

    .line 142
    invoke-static {}, Lcom/etherealnymph/dim/DimAccessibilityService;->peek()Lcom/etherealnymph/dim/DimAccessibilityService;

    move-result-object v3

    if-eqz v3, :cond_26

    .line 144
    invoke-virtual {v3}, Lcom/etherealnymph/dim/DimAccessibilityService;->syncBall()V

    goto :goto_32

    :cond_26
    if-eqz v1, :cond_32

    const v1, 0x7f07004f

    .line 146
    invoke-static {v0, v1, v2}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object v0

    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    .line 148
    :cond_32
    :goto_32
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 149
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->onChanged:Ljava/lang/Runnable;

    if-eqz p0, :cond_3c

    .line 150
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_3c
    :goto_3c
    return-void
.end method

.method public static $r8$lambda$NT6sk6jNz0TOzxyjpTrsXVV6V-k(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 161
    new-instance v0, Landroid/app/AlertDialog$Builder;

    iget-object v1, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    const v2, 0x7f080005

    invoke-direct {v0, v1, v2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const v1, 0x7f07001d

    .line 162
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const v1, 0x7f07001c

    .line 163
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setMessage(I)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda1;

    invoke-direct {v1, p0}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/dim/SettingsSheet;)V

    const p0, 0x7f07001b

    .line 164
    invoke-virtual {v0, p0, v1}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    const v0, 0x7f070008

    const/4 v1, 0x0

    .line 173
    invoke-virtual {p0, v0, v1}, Landroid/app/AlertDialog$Builder;->setNegativeButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 174
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    return-void
.end method

.method public static $r8$lambda$NuK6EXtAI0uCz-YestBb2OAwnqY(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 3

    .line 125
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    const-string v1, "admin"

    invoke-static {v0, v1}, Lcom/etherealnymph/dim/Prefs;->setMethod(Landroid/app/Activity;Ljava/lang/String;)V

    .line 126
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 127
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->onChanged:Ljava/lang/Runnable;

    if-eqz p0, :cond_11

    .line 128
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_11
    return-void
.end method

.method public static $r8$lambda$NudYpa3dTJMjpiPoB3SPXz_il8w(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 3

    .line 125
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    const-string v1, "auto"

    invoke-static {v0, v1}, Lcom/etherealnymph/dim/Prefs;->setMethod(Landroid/app/Activity;Ljava/lang/String;)V

    .line 126
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 127
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->onChanged:Ljava/lang/Runnable;

    if-eqz p0, :cond_11

    .line 128
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_11
    return-void
.end method

.method public static synthetic $r8$lambda$Q0YIhcXxESA48P1R5D6L3-t3kbk(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 1

    .line 69
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->dismiss()V

    .line 70
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->openDisplay:Ljava/lang/Runnable;

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void
.end method

.method public static $r8$lambda$cW6bKJXdpMOnSb78G8Hcb7rEvso(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 3

    .line 155
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    .line 155
    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->haptics(Landroid/content/Context;)Z

    move-result v1

    xor-int/lit8 v1, v1, 0x1

    invoke-static {v0, v1}, Lcom/etherealnymph/dim/Prefs;->setHaptics(Landroid/app/Activity;Z)V

    .line 156
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 157
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->hapticsSwitch:Landroid/widget/Switch;

    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->click(Landroid/view/View;)V

    return-void
.end method

.method public static $r8$lambda$vKnGebczxMumZNlLzrmXcxJbjJQ(Lcom/etherealnymph/dim/SettingsSheet;)V
    .registers 6

    .line 146
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    const-string v1, "device_policy"

    .line 146
    invoke-virtual {v0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Landroid/app/admin/DevicePolicyManager;

    const/4 v2, 0x0

    if-nez v1, :cond_e

    goto :goto_21

    .line 42
    :cond_e
    new-instance v3, Landroid/content/ComponentName;

    const-class v4, Lcom/etherealnymph/dim/LockAdminReceiver;

    invoke-direct {v3, v0, v4}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 152
    :try_start_15
    invoke-virtual {v1, v3}, Landroid/app/admin/DevicePolicyManager;->isAdminActive(Landroid/content/ComponentName;)Z

    move-result v4

    if-nez v4, :cond_1c

    goto :goto_21

    .line 155
    :cond_1c
    invoke-virtual {v1, v3}, Landroid/app/admin/DevicePolicyManager;->removeActiveAdmin(Landroid/content/ComponentName;)V
    :try_end_1f
    .catchall {:try_start_15 .. :try_end_1f} :catchall_21

    const/4 v1, 0x1

    goto :goto_22

    :catchall_21
    :goto_21
    move v1, v2

    :goto_22
    if-eqz v1, :cond_38

    const v1, 0x7f07004e

    .line 166
    invoke-static {v0, v1, v2}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object v0

    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    .line 167
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 168
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->onChanged:Ljava/lang/Runnable;

    if-eqz p0, :cond_38

    .line 169
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_38
    return-void
.end method

.method constructor <init>(Landroid/app/Activity;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;)V
    .registers 5

    .line 36
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 37
    iput-object p1, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    .line 38
    iput-object p2, p0, Lcom/etherealnymph/dim/SettingsSheet;->onChanged:Ljava/lang/Runnable;

    .line 39
    iput-object p3, p0, Lcom/etherealnymph/dim/SettingsSheet;->openSetup:Ljava/lang/Runnable;

    .line 40
    iput-object p4, p0, Lcom/etherealnymph/dim/SettingsSheet;->openDisplay:Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method final dismiss()V
    .registers 1

    .line 119
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    if-eqz p0, :cond_7

    .line 120
    invoke-virtual {p0}, Landroid/app/Dialog;->dismiss()V

    :cond_7
    return-void
.end method

.method final isShowing()Z
    .registers 1

    .line 44
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    if-eqz p0, :cond_c

    invoke-virtual {p0}, Landroid/app/Dialog;->isShowing()Z

    move-result p0

    if-eqz p0, :cond_c

    const/4 p0, 0x1

    goto :goto_d

    :cond_c
    const/4 p0, 0x0

    :goto_d
    return p0
.end method

.method final refresh()V
    .registers 7

    .line 99
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAuto:Landroid/widget/ImageView;

    if-nez v0, :cond_5

    return-void

    .line 102
    :cond_5
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->method(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v1

    .line 103
    iget-object v2, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAuto:Landroid/widget/ImageView;

    const-string v3, "auto"

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const/4 v4, 0x4

    const/4 v5, 0x0

    if-eqz v3, :cond_19

    move v3, v5

    goto :goto_1a

    :cond_19
    move v3, v4

    :goto_1a
    invoke-virtual {v2, v3}, Landroid/widget/ImageView;->setVisibility(I)V

    .line 104
    iget-object v2, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAccessibility:Landroid/widget/ImageView;

    const-string v3, "accessibility"

    .line 105
    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_29

    move v3, v5

    goto :goto_2a

    :cond_29
    move v3, v4

    .line 104
    :goto_2a
    invoke-virtual {v2, v3}, Landroid/widget/ImageView;->setVisibility(I)V

    .line 106
    iget-object v2, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAdmin:Landroid/widget/ImageView;

    const-string v3, "admin"

    invoke-virtual {v3, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_38

    move v4, v5

    :cond_38
    invoke-virtual {v2, v4}, Landroid/widget/ImageView;->setVisibility(I)V

    .line 108
    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->isAccessibilityEnabled(Landroid/content/Context;)Z

    move-result v1

    .line 109
    iget-object v2, p0, Lcom/etherealnymph/dim/SettingsSheet;->floatingSwitch:Landroid/widget/Switch;

    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->floating(Landroid/content/Context;)Z

    move-result v3

    if-eqz v3, :cond_4b

    if-eqz v1, :cond_4b

    const/4 v3, 0x1

    goto :goto_4c

    :cond_4b
    move v3, v5

    :goto_4c
    invoke-virtual {v2, v3}, Landroid/widget/Switch;->setChecked(Z)V

    .line 110
    iget-object v2, p0, Lcom/etherealnymph/dim/SettingsSheet;->floatingSwitch:Landroid/widget/Switch;

    invoke-virtual {v2, v1}, Landroid/view/View;->setEnabled(Z)V

    .line 111
    iget-object v2, p0, Lcom/etherealnymph/dim/SettingsSheet;->floatingSub:Landroid/widget/TextView;

    if-eqz v1, :cond_5c

    const v1, 0x7f070028

    goto :goto_5f

    :cond_5c
    const v1, 0x7f07001f

    :goto_5f
    invoke-virtual {v2, v1}, Landroid/widget/TextView;->setText(I)V

    .line 114
    iget-object v1, p0, Lcom/etherealnymph/dim/SettingsSheet;->hapticsSwitch:Landroid/widget/Switch;

    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->haptics(Landroid/content/Context;)Z

    move-result v2

    invoke-virtual {v1, v2}, Landroid/widget/Switch;->setChecked(Z)V

    .line 115
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->revokeRow:Landroid/view/View;

    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->isAdminActive(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_74

    goto :goto_76

    :cond_74
    const/16 v5, 0x8

    :goto_76
    invoke-virtual {p0, v5}, Landroid/view/View;->setVisibility(I)V

    return-void
.end method

.method final show()V
    .registers 10

    .line 48
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_a

    .line 49
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    return-void

    .line 52
    :cond_a
    new-instance v0, Landroid/app/Dialog;

    iget-object v1, p0, Lcom/etherealnymph/dim/SettingsSheet;->host:Landroid/app/Activity;

    const v2, 0x7f080006

    invoke-direct {v0, v1, v2}, Landroid/app/Dialog;-><init>(Landroid/content/Context;I)V

    iput-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    const/4 v2, 0x1

    .line 53
    invoke-virtual {v0, v2}, Landroid/app/Dialog;->requestWindowFeature(I)Z

    .line 54
    invoke-static {v1}, Landroid/view/LayoutInflater;->from(Landroid/content/Context;)Landroid/view/LayoutInflater;

    move-result-object v0

    const v1, 0x7f060001

    const/4 v3, 0x0

    invoke-virtual {v0, v1, v3}, Landroid/view/LayoutInflater;->inflate(ILandroid/view/ViewGroup;)Landroid/view/View;

    move-result-object v0

    .line 55
    iget-object v1, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {v1, v0}, Landroid/app/Dialog;->setContentView(Landroid/view/View;)V

    .line 56
    iget-object v1, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {v1, v2}, Landroid/app/Dialog;->setCanceledOnTouchOutside(Z)V

    .line 58
    iget-object v1, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {v1}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v1

    const/4 v3, -0x2

    const/4 v4, -0x1

    const/4 v5, 0x2

    const/4 v6, 0x0

    if-eqz v1, :cond_5b

    .line 60
    new-instance v7, Landroid/graphics/drawable/ColorDrawable;

    invoke-direct {v7, v6}, Landroid/graphics/drawable/ColorDrawable;-><init>(I)V

    invoke-virtual {v1, v7}, Landroid/view/Window;->setBackgroundDrawable(Landroid/graphics/drawable/Drawable;)V

    .line 61
    invoke-virtual {v1, v5}, Landroid/view/Window;->addFlags(I)V

    const v7, 0x3f0ccccd    # 0.55f

    .line 62
    invoke-virtual {v1, v7}, Landroid/view/Window;->setDimAmount(F)V

    const/16 v7, 0x50

    .line 63
    invoke-virtual {v1, v7}, Landroid/view/Window;->setGravity(I)V

    .line 64
    invoke-virtual {v1, v4, v3}, Landroid/view/Window;->setLayout(II)V

    const v7, 0x7f080001

    .line 65
    invoke-virtual {v1, v7}, Landroid/view/Window;->setWindowAnimations(I)V

    :cond_5b
    const v7, 0x7f050007

    .line 68
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    new-instance v8, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    invoke-direct {v8, p0, v6}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    invoke-virtual {v7, v8}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v6, 0x7f050004

    .line 72
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    check-cast v6, Landroid/widget/ImageView;

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAuto:Landroid/widget/ImageView;

    const v6, 0x7f050002

    .line 73
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    check-cast v6, Landroid/widget/ImageView;

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAccessibility:Landroid/widget/ImageView;

    const v6, 0x7f050003

    .line 74
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    check-cast v6, Landroid/widget/ImageView;

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->checkAdmin:Landroid/widget/ImageView;

    const v6, 0x7f050021

    .line 75
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    check-cast v6, Landroid/widget/Switch;

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->floatingSwitch:Landroid/widget/Switch;

    const v6, 0x7f050022

    .line 76
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    check-cast v6, Landroid/widget/Switch;

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->hapticsSwitch:Landroid/widget/Switch;

    const v6, 0x7f050009

    .line 77
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    check-cast v6, Landroid/widget/TextView;

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->floatingSub:Landroid/widget/TextView;

    const v6, 0x7f05000f

    .line 78
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    iput-object v6, p0, Lcom/etherealnymph/dim/SettingsSheet;->revokeRow:Landroid/view/View;

    const v6, 0x7f05000e

    .line 80
    invoke-virtual {v0, v6}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v6

    new-instance v7, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    invoke-direct {v7, p0, v2}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    .line 81
    invoke-virtual {v6, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v2, 0x7f05000c

    .line 82
    invoke-virtual {v0, v2}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v2

    new-instance v6, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    invoke-direct {v6, p0, v5}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    .line 83
    invoke-virtual {v2, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v2, 0x7f05000d

    .line 84
    invoke-virtual {v0, v2}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v2

    new-instance v5, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    const/4 v6, 0x3

    invoke-direct {v5, p0, v6}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    .line 85
    invoke-virtual {v2, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v2, 0x7f050008

    .line 87
    invoke-virtual {v0, v2}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v2

    new-instance v5, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    const/4 v6, 0x4

    invoke-direct {v5, p0, v6}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    invoke-virtual {v2, v5}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v2, 0x7f05000b

    .line 88
    invoke-virtual {v0, v2}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v0

    new-instance v2, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    const/4 v5, 0x5

    invoke-direct {v2, p0, v5}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    invoke-virtual {v0, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 89
    iget-object v0, p0, Lcom/etherealnymph/dim/SettingsSheet;->revokeRow:Landroid/view/View;

    new-instance v2, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;

    const/4 v5, 0x6

    invoke-direct {v2, p0, v5}, Lcom/etherealnymph/dim/SettingsSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SettingsSheet;I)V

    invoke-virtual {v0, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 91
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SettingsSheet;->refresh()V

    .line 92
    iget-object p0, p0, Lcom/etherealnymph/dim/SettingsSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {p0}, Landroid/app/Dialog;->show()V

    if-eqz v1, :cond_11b

    .line 94
    invoke-virtual {v1, v4, v3}, Landroid/view/Window;->setLayout(II)V

    :cond_11b
    return-void
.end method
