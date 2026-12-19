.class public final synthetic Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/dim/SetupSheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/dim/SetupSheet;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/dim/SetupSheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/dim/SetupSheet$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/dim/SetupSheet;

    packed-switch p1, :pswitch_data_14

    goto :goto_10

    :pswitch_8
    invoke-static {p0}, Lcom/etherealnymph/dim/SetupSheet;->$r8$lambda$mh9YI7Rs2TXpZsRRT_EREQhcCuU(Lcom/etherealnymph/dim/SetupSheet;)V

    return-void

    .line 67
    :pswitch_c
    invoke-virtual {p0}, Lcom/etherealnymph/dim/SetupSheet;->dismiss()V

    return-void

    .line 0
    :goto_10
    invoke-static {p0}, Lcom/etherealnymph/dim/SetupSheet;->$r8$lambda$yjz-144cZtmTwUG8lIs8kt7t1NY(Lcom/etherealnymph/dim/SetupSheet;)V

    return-void

    :pswitch_data_14
    .packed-switch 0x0
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method
