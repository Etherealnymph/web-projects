.class public final synthetic Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/Sheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Sheet$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/Sheet;

    packed-switch p1, :pswitch_data_2a

    goto :goto_26

    :pswitch_8
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Sheet;->$r8$lambda$pJ7281frrCRouDiKTm86IOxbWv4(Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    .line 410
    :pswitch_c
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 427
    :pswitch_10
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 399
    :pswitch_14
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 0
    :pswitch_18
    sget p1, Lcom/etherealnymph/courseflow/MainActivity;->$r8$clinit:I

    .line 814
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 268
    :pswitch_1e
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 243
    :pswitch_22
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    .line 225
    :goto_26
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Sheet;->dismiss()V

    return-void

    :pswitch_data_2a
    .packed-switch 0x0
        :pswitch_22
        :pswitch_1e
        :pswitch_18
        :pswitch_14
        :pswitch_10
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method
