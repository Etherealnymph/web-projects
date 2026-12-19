.class public final synthetic Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/dim/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/dim/MainActivity;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/dim/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 11

    iget p1, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/dim/MainActivity;

    packed-switch p1, :pswitch_data_70

    goto :goto_6c

    :pswitch_8
    sget p1, Lcom/etherealnymph/dim/MainActivity;->$r8$clinit:I

    .line 279
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v0, 0x21

    const/4 v1, 0x1

    const v2, 0x7f070055

    if-ge p1, v0, :cond_1f

    .line 0
    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 280
    invoke-static {p0, v2, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    goto :goto_5b

    .line 283
    :cond_1f
    const-class p1, Landroid/app/StatusBarManager;

    invoke-virtual {p0, p1}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object p1

    move-object v3, p1

    check-cast v3, Landroid/app/StatusBarManager;

    if-nez v3, :cond_32

    .line 285
    invoke-static {p0, v2, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    goto :goto_5b

    .line 289
    :cond_32
    :try_start_32
    new-instance v4, Landroid/content/ComponentName;

    const-class p1, Lcom/etherealnymph/dim/LockTileService;

    invoke-direct {v4, p0, p1}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const p1, 0x7f07004c

    .line 291
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v5

    const p1, 0x7f040012

    .line 292
    invoke-static {p0, p1}, Landroid/graphics/drawable/Icon;->createWithResource(Landroid/content/Context;I)Landroid/graphics/drawable/Icon;

    move-result-object v6

    .line 293
    invoke-virtual {p0}, Landroid/content/Context;->getMainExecutor()Ljava/util/concurrent/Executor;

    move-result-object v7

    new-instance v8, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda6;

    invoke-direct {v8, p0}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda6;-><init>(Lcom/etherealnymph/dim/MainActivity;)V

    .line 289
    invoke-static/range {v3 .. v8}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline2;->m(Landroid/app/StatusBarManager;Landroid/content/ComponentName;Ljava/lang/String;Landroid/graphics/drawable/Icon;Ljava/util/concurrent/Executor;Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda6;)V
    :try_end_53
    .catchall {:try_start_32 .. :try_end_53} :catchall_54

    goto :goto_5b

    .line 307
    :catchall_54
    invoke-static {p0, v2, v1}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    :goto_5b
    return-void

    .line 0
    :pswitch_5c
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$GsH7EubFDoYUSAcSk6ErYjbJmKE(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_60
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$rC-xuORFWyuR_NyX6I0nWBfbSS8(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_64
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$x9yuCDlRjhkiIDRezKgUUoJWqGs(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_68
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$esGmcn4CDPsEZJuMUdZo8hjfAT4(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :goto_6c
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$yE7SOBAehFzHLBXjF-PaEXPjWcY(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_data_70
    .packed-switch 0x0
        :pswitch_68
        :pswitch_64
        :pswitch_60
        :pswitch_5c
        :pswitch_8
    .end packed-switch
.end method
