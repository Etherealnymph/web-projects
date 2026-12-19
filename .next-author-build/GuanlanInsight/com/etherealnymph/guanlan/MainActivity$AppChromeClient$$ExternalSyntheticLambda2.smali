.class public final synthetic Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnClickListener;


# instance fields
.field public final synthetic f$0:Landroid/webkit/JsPromptResult;

.field public final synthetic f$1:Landroid/widget/EditText;


# direct methods
.method public synthetic constructor <init>(Landroid/webkit/JsPromptResult;Landroid/widget/EditText;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;->f$0:Landroid/webkit/JsPromptResult;

    iput-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;->f$1:Landroid/widget/EditText;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/content/DialogInterface;I)V
    .registers 3

    .line 1641
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;->f$1:Landroid/widget/EditText;

    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;->f$0:Landroid/webkit/JsPromptResult;

    invoke-virtual {p0, p1}, Landroid/webkit/JsPromptResult;->confirm(Ljava/lang/String;)V

    return-void
.end method
