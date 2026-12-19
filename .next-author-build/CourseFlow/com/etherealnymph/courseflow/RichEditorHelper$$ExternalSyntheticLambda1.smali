.class public final synthetic Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/BooleanSupplier;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final getAsBoolean()Z
    .registers 2

    iget v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

    packed-switch v0, :pswitch_data_18

    goto :goto_12

    :pswitch_8
    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$MFsXMxtDO1bUxOiCJo4WEvWIFbE(Lcom/etherealnymph/courseflow/RichEditorHelper;)Z

    move-result p0

    return p0

    :pswitch_d
    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$xW-Tb1cEnOwV9XKrDXMh_DxShFU(Lcom/etherealnymph/courseflow/RichEditorHelper;)Z

    move-result p0

    return p0

    :goto_12
    invoke-static {p0}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$8hYOX81DGMcDq4ADmzVSVb8MVrQ(Lcom/etherealnymph/courseflow/RichEditorHelper;)Z

    move-result p0

    return p0

    nop

    :pswitch_data_18
    .packed-switch 0x0
        :pswitch_d
        :pswitch_8
    .end packed-switch
.end method
