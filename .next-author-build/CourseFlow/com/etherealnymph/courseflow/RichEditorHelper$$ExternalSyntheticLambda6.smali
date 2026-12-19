.class public final synthetic Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Lcom/etherealnymph/courseflow/MainActivity$AttachmentSink;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RichEditorHelper;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

    packed-switch v0, :pswitch_data_18

    goto :goto_14

    :pswitch_8
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V

    return-void

    :pswitch_c
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V

    return-void

    :pswitch_10
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V

    return-void

    :goto_14
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/RichEditorHelper;->addAttachment(Lcom/etherealnymph/courseflow/Store$Attachment;)V

    return-void

    :pswitch_data_18
    .packed-switch 0x0
        :pswitch_10
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method
