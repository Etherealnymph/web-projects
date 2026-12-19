.class final Lcom/etherealnymph/dim/SetupSheet;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field private accAction:Landroid/widget/TextView;

.field private accCard:Landroid/view/View;

.field private accState:Landroid/widget/TextView;

.field private adminAction:Landroid/widget/TextView;

.field private adminCard:Landroid/view/View;

.field private adminState:Landroid/widget/TextView;

.field private dialog:Landroid/app/Dialog;

.field private final host:Landroid/app/Activity;

.field private final onChanged:Ljava/lang/Runnable;


# direct methods
.method public static synthetic $r8$lambda$NFHV_Af93hIDoVrZbXzRX2TQeHg(Lcom/etherealnymph/dim/SetupSheet;)V
    .registers 1

    .line 77
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->onChanged:Ljava/lang/Runnable;

    if-eqz p0, :cond_7

    .line 78
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_7
    return-void
.end method

.method public static $r8$lambda$mh9YI7Rs2TXpZsRRT_EREQhcCuU(Lcom/etherealnymph/dim/SetupSheet;)V
    .registers 3

    .line 116
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->host:Landroid/app/Activity;

    const v0, 0x7f070037

    const/4 v1, 0x1

    .line 116
    invoke-static {p0, v0, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object v0

    invoke-virtual {v0}, Landroid/widget/Toast;->show()V

    .line 126
    :try_start_d
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.settings.ACCESSIBILITY_SETTINGS"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    .line 127
    invoke-virtual {p0, v0}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    :try_end_17
    .catchall {:try_start_d .. :try_end_17} :catchall_17

    :catchall_17
    return-void
.end method

.method public static $r8$lambda$yjz-144cZtmTwUG8lIs8kt7t1NY(Lcom/etherealnymph/dim/SetupSheet;)V
    .registers 5

    .line 70
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->host:Landroid/app/Activity;

    .line 70
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->isAdminActive(Landroid/content/Context;)Z

    move-result v0

    if-eqz v0, :cond_14

    const v0, 0x7f07003d

    const/4 v1, 0x0

    .line 71
    invoke-static {p0, v0, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    goto :goto_36

    .line 135
    :cond_14
    :try_start_14
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.app.action.ADD_DEVICE_ADMIN"

    invoke-direct {v0, v1}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v1, "android.app.extra.DEVICE_ADMIN"

    .line 42
    new-instance v2, Landroid/content/ComponentName;

    const-class v3, Lcom/etherealnymph/dim/LockAdminReceiver;

    invoke-direct {v2, p0, v3}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 136
    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    const-string v1, "android.app.extra.ADD_EXPLANATION"

    const v2, 0x7f070004

    .line 138
    invoke-virtual {p0, v2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v2

    .line 137
    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 139
    invoke-virtual {p0, v0}, Landroid/app/Activity;->startActivity(Landroid/content/Intent;)V
    :try_end_36
    .catchall {:try_start_14 .. :try_end_36} :catchall_36

    :catchall_36
    :goto_36
    return-void
.end method

.method constructor <init>(Landroid/app/Activity;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;)V
    .registers 3

    .line 30
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 31
    iput-object p1, p0, Lcom/etherealnymph/dim/SetupSheet;->host:Landroid/app/Activity;

    .line 32
    iput-object p2, p0, Lcom/etherealnymph/dim/SetupSheet;->onChanged:Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method final dismiss()V
    .registers 1

    .line 110
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    if-eqz p0, :cond_7

    .line 111
    invoke-virtual {p0}, Landroid/app/Dialog;->dismiss()V

    :cond_7
    return-void
.end method

.method final isShowing()Z
    .registers 1

    .line 36
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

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
    .registers 13

    .line 90
    iget-object v0, p0, Lcom/etherealnymph/dim/SetupSheet;->accCard:Landroid/view/View;

    if-nez v0, :cond_5

    return-void

    .line 93
    :cond_5
    iget-object v0, p0, Lcom/etherealnymph/dim/SetupSheet;->host:Landroid/app/Activity;

    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->isAccessibilityEnabled(Landroid/content/Context;)Z

    move-result v1

    .line 94
    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->isAdminActive(Landroid/content/Context;)Z

    move-result v2

    .line 96
    iget-object v3, p0, Lcom/etherealnymph/dim/SetupSheet;->accState:Landroid/widget/TextView;

    const v4, 0x7f070042

    const v5, 0x7f070041

    if-eqz v1, :cond_1b

    move v6, v4

    goto :goto_1c

    :cond_1b
    move v6, v5

    :goto_1c
    invoke-virtual {v3, v6}, Landroid/widget/TextView;->setText(I)V

    .line 97
    iget-object v3, p0, Lcom/etherealnymph/dim/SetupSheet;->accState:Landroid/widget/TextView;

    const/high16 v6, 0x7f030000

    const v7, 0x7f03000e

    if-eqz v1, :cond_2a

    move v8, v6

    goto :goto_2b

    :cond_2a
    move v8, v7

    :goto_2b
    invoke-virtual {v0, v8}, Landroid/content/Context;->getColor(I)I

    move-result v8

    invoke-virtual {v3, v8}, Landroid/widget/TextView;->setTextColor(I)V

    .line 98
    iget-object v3, p0, Lcom/etherealnymph/dim/SetupSheet;->accAction:Landroid/widget/TextView;

    const v8, 0x7f070039

    const v9, 0x7f07003a

    if-eqz v1, :cond_3e

    move v10, v8

    goto :goto_3f

    :cond_3e
    move v10, v9

    :goto_3f
    invoke-virtual {v3, v10}, Landroid/widget/TextView;->setText(I)V

    .line 99
    iget-object v3, p0, Lcom/etherealnymph/dim/SetupSheet;->accAction:Landroid/widget/TextView;

    if-eqz v1, :cond_48

    move v10, v7

    goto :goto_49

    :cond_48
    move v10, v6

    :goto_49
    invoke-virtual {v0, v10}, Landroid/content/Context;->getColor(I)I

    move-result v10

    invoke-virtual {v3, v10}, Landroid/widget/TextView;->setTextColor(I)V

    .line 100
    iget-object v3, p0, Lcom/etherealnymph/dim/SetupSheet;->accCard:Landroid/view/View;

    const v10, 0x7f040008

    const v11, 0x7f040007

    if-eqz v1, :cond_5c

    move v1, v10

    goto :goto_5d

    :cond_5c
    move v1, v11

    :goto_5d
    invoke-virtual {v3, v1}, Landroid/view/View;->setBackgroundResource(I)V

    .line 102
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->adminState:Landroid/widget/TextView;

    if-eqz v2, :cond_65

    goto :goto_66

    :cond_65
    move v4, v5

    :goto_66
    invoke-virtual {v1, v4}, Landroid/widget/TextView;->setText(I)V

    .line 103
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->adminState:Landroid/widget/TextView;

    if-eqz v2, :cond_6f

    move v3, v6

    goto :goto_70

    :cond_6f
    move v3, v7

    :goto_70
    invoke-virtual {v0, v3}, Landroid/content/Context;->getColor(I)I

    move-result v3

    invoke-virtual {v1, v3}, Landroid/widget/TextView;->setTextColor(I)V

    .line 104
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->adminAction:Landroid/widget/TextView;

    if-eqz v2, :cond_7c

    goto :goto_7d

    :cond_7c
    move v8, v9

    :goto_7d
    invoke-virtual {v1, v8}, Landroid/widget/TextView;->setText(I)V

    .line 105
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->adminAction:Landroid/widget/TextView;

    if-eqz v2, :cond_85

    move v6, v7

    :cond_85
    invoke-virtual {v0, v6}, Landroid/content/Context;->getColor(I)I

    move-result v0

    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setTextColor(I)V

    .line 106
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->adminCard:Landroid/view/View;

    if-eqz v2, :cond_91

    goto :goto_92

    :cond_91
    move v10, v11

    :goto_92
    invoke-virtual {p0, v10}, Landroid/view/View;->setBackgroundResource(I)V

    return-void
.end method

.method final show()V
    .registers 9

    .line 40
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SetupSheet;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_a

    .line 41
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SetupSheet;->refresh()V

    return-void

    .line 44
    :cond_a
    new-instance v0, Landroid/app/Dialog;

    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->host:Landroid/app/Activity;

    const v2, 0x7f080006

    invoke-direct {v0, v1, v2}, Landroid/app/Dialog;-><init>(Landroid/content/Context;I)V

    iput-object v0, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    const/4 v2, 0x1

    .line 45
    invoke-virtual {v0, v2}, Landroid/app/Dialog;->requestWindowFeature(I)Z

    .line 46
    invoke-static {v1}, Landroid/view/LayoutInflater;->from(Landroid/content/Context;)Landroid/view/LayoutInflater;

    move-result-object v0

    const v1, 0x7f060002

    const/4 v3, 0x0

    invoke-virtual {v0, v1, v3}, Landroid/view/LayoutInflater;->inflate(ILandroid/view/ViewGroup;)Landroid/view/View;

    move-result-object v0

    .line 47
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {v1, v0}, Landroid/app/Dialog;->setContentView(Landroid/view/View;)V

    .line 48
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {v1, v2}, Landroid/app/Dialog;->setCanceledOnTouchOutside(Z)V

    .line 50
    iget-object v1, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {v1}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object v1

    const/4 v3, -0x2

    const/4 v4, -0x1

    const/4 v5, 0x2

    const/4 v6, 0x0

    if-eqz v1, :cond_5b

    .line 52
    new-instance v7, Landroid/graphics/drawable/ColorDrawable;

    invoke-direct {v7, v6}, Landroid/graphics/drawable/ColorDrawable;-><init>(I)V

    invoke-virtual {v1, v7}, Landroid/view/Window;->setBackgroundDrawable(Landroid/graphics/drawable/Drawable;)V

    .line 53
    invoke-virtual {v1, v5}, Landroid/view/Window;->addFlags(I)V

    const v7, 0x3f0ccccd    # 0.55f

    .line 54
    invoke-virtual {v1, v7}, Landroid/view/Window;->setDimAmount(F)V

    const/16 v7, 0x50

    .line 55
    invoke-virtual {v1, v7}, Landroid/view/Window;->setGravity(I)V

    .line 56
    invoke-virtual {v1, v4, v3}, Landroid/view/Window;->setLayout(II)V

    const v7, 0x7f080001

    .line 57
    invoke-virtual {v1, v7}, Landroid/view/Window;->setWindowAnimations(I)V

    :cond_5b
    const v7, 0x7f050018

    .line 60
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    iput-object v7, p0, Lcom/etherealnymph/dim/SetupSheet;->accCard:Landroid/view/View;

    const v7, 0x7f05001b

    .line 61
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    iput-object v7, p0, Lcom/etherealnymph/dim/SetupSheet;->adminCard:Landroid/view/View;

    const v7, 0x7f050019

    .line 62
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    check-cast v7, Landroid/widget/TextView;

    iput-object v7, p0, Lcom/etherealnymph/dim/SetupSheet;->accState:Landroid/widget/TextView;

    const v7, 0x7f05001c

    .line 63
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    check-cast v7, Landroid/widget/TextView;

    iput-object v7, p0, Lcom/etherealnymph/dim/SetupSheet;->adminState:Landroid/widget/TextView;

    const v7, 0x7f050017

    .line 64
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    check-cast v7, Landroid/widget/TextView;

    iput-object v7, p0, Lcom/etherealnymph/dim/SetupSheet;->accAction:Landroid/widget/TextView;

    const v7, 0x7f05001a

    .line 65
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v7

    check-cast v7, Landroid/widget/TextView;

    iput-object v7, p0, Lcom/etherealnymph/dim/SetupSheet;->adminAction:Landroid/widget/TextView;

    const v7, 0x7f05001d

    .line 67
    invoke-virtual {v0, v7}, Landroid/view/View;->findViewById(I)Landroid/view/View;

    move-result-object v0

    new-instance v7, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;

    invoke-direct {v7, p0, v6}, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SetupSheet;I)V

    invoke-virtual {v0, v7}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 68
    iget-object v0, p0, Lcom/etherealnymph/dim/SetupSheet;->accCard:Landroid/view/View;

    new-instance v6, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;

    invoke-direct {v6, p0, v2}, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SetupSheet;I)V

    invoke-virtual {v0, v6}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 69
    iget-object v0, p0, Lcom/etherealnymph/dim/SetupSheet;->adminCard:Landroid/view/View;

    new-instance v2, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;

    invoke-direct {v2, p0, v5}, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dim/SetupSheet;I)V

    invoke-virtual {v0, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 76
    iget-object v0, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    new-instance v2, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda1;

    invoke-direct {v2, p0}, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda1;-><init>(Lcom/etherealnymph/dim/SetupSheet;)V

    invoke-virtual {v0, v2}, Landroid/app/Dialog;->setOnDismissListener(Landroid/content/DialogInterface$OnDismissListener;)V

    .line 82
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SetupSheet;->refresh()V

    .line 83
    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet;->dialog:Landroid/app/Dialog;

    invoke-virtual {p0}, Landroid/app/Dialog;->show()V

    if-eqz v1, :cond_d3

    .line 85
    invoke-virtual {v1, v4, v3}, Landroid/view/Window;->setLayout(II)V

    :cond_d3
    return-void
.end method
