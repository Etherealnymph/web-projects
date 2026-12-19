.class public final synthetic Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Landroid/content/ContextWrapper;


# direct methods
.method public synthetic constructor <init>(Landroid/content/ContextWrapper;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;->f$0:Landroid/content/ContextWrapper;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 2

    iget v0, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;->f$0:Landroid/content/ContextWrapper;

    packed-switch v0, :pswitch_data_2c

    goto :goto_26

    :pswitch_8
    check-cast p0, Lcom/etherealnymph/dim/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$tblgtjMW6wdS6fiwr3d5nie3U9c(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_e
    check-cast p0, Lcom/etherealnymph/dim/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$X-WgOOg7rYECPZ_vLxyScvcayEU(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_14
    check-cast p0, Lcom/etherealnymph/dim/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$i2xgIG7L8H7699d2stA-M12B1FA(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_1a
    check-cast p0, Lcom/etherealnymph/dim/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$i2xgIG7L8H7699d2stA-M12B1FA(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :pswitch_20
    check-cast p0, Lcom/etherealnymph/dim/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity;->$r8$lambda$X-WgOOg7rYECPZ_vLxyScvcayEU(Lcom/etherealnymph/dim/MainActivity;)V

    return-void

    :goto_26
    check-cast p0, Lcom/etherealnymph/dim/LockTileService;

    invoke-static {p0}, Lcom/etherealnymph/dim/LockTileService;->$r8$lambda$_gRvLcPWedSByNzzTkJOdErdls0(Lcom/etherealnymph/dim/LockTileService;)V

    return-void

    :pswitch_data_2c
    .packed-switch 0x0
        :pswitch_20
        :pswitch_1a
        :pswitch_14
        :pswitch_e
        :pswitch_8
    .end packed-switch
.end method
